const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { isValidEmail, requireFields } = require('../utils/validators');

const signToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res, next) => {
  try {
    const { full_name, email, password, phone, role, specialization } = req.body;
    const missing = requireFields(req.body, ['full_name', 'email', 'password']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing required fields: ${missing.join(', ')}`);
    }
    if (!isValidEmail(email)) {
      return sendError(res, 400, 'Please provide a valid email address.');
    }
    if (String(password).length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters long.');
    }

    const existing = await userModel.findByEmail(email.trim().toLowerCase());
    if (existing) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    // Allow owner or mechanic self-registration; admin accounts are created by admins/seed
    const safeRole = role === 'mechanic' ? 'mechanic' : 'owner';
    const password_hash = await bcrypt.hash(password, 10);

    const user = await userModel.createUser({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      password_hash,
      phone: phone || null,
      role: safeRole,
      specialization: safeRole === 'mechanic' ? specialization || 'General Maintenance' : null,
    });

    const token = signToken(user);
    return sendSuccess(res, 201, 'Registration successful.', { token, user });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const missing = requireFields(req.body, ['email', 'password']);
    if (missing.length > 0) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const userRecord = await userModel.findByEmail(email.trim().toLowerCase());
    if (!userRecord) {
      return sendError(res, 401, 'Invalid email or password.');
    }
    if (!userRecord.is_active) {
      return sendError(res, 403, 'Your account has been deactivated. Contact an administrator.');
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const user = {
      id: userRecord.id,
      full_name: userRecord.full_name,
      email: userRecord.email,
      phone: userRecord.phone,
      role: userRecord.role,
      specialization: userRecord.specialization,
      is_active: userRecord.is_active,
    };

    const token = signToken(user);
    return sendSuccess(res, 200, 'Login successful.', { token, user });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }
    return sendSuccess(res, 200, 'Profile fetched.', user);
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, getProfile };
