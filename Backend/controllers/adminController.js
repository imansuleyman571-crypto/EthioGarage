const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const dashboardService = require('../services/dashboardService');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { requireFields, isValidEmail } = require('../utils/validators');

const getDashboard = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      const stats = await dashboardService.getAdminDashboardStats();
      return sendSuccess(res, 200, 'Admin dashboard stats.', stats);
    }
    if (req.user.role === 'mechanic') {
      const stats = await dashboardService.getMechanicDashboardStats(req.user.id);
      return sendSuccess(res, 200, 'Mechanic dashboard stats.', stats);
    }
    const stats = await dashboardService.getOwnerDashboardStats(req.user.id);
    return sendSuccess(res, 200, 'Owner dashboard stats.', stats);
  } catch (error) {
    return next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await userModel.getAllUsers();
    return sendSuccess(res, 200, 'Users fetched.', users);
  } catch (error) {
    return next(error);
  }
};

const listMechanics = async (req, res, next) => {
  try {
    const mechanics = await userModel.getMechanics();
    return sendSuccess(res, 200, 'Mechanics fetched.', mechanics);
  } catch (error) {
    return next(error);
  }
};

const createUserByAdmin = async (req, res, next) => {
  try {
    const { full_name, email, password, phone, role, specialization } = req.body;
    const missing = requireFields(req.body, ['full_name', 'email', 'password', 'role']);
    if (missing.length > 0) {
      return sendError(res, 400, `Missing fields: ${missing.join(', ')}`);
    }
    if (!isValidEmail(email)) {
      return sendError(res, 400, 'Invalid email format.');
    }
    const existing = await userModel.findByEmail(email.trim().toLowerCase());
    if (existing) {
      return sendError(res, 409, 'Email already registered.');
    }

    const password_hash = await bcrypt.hash(password, 10);
    const created = await userModel.createUser({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      password_hash,
      phone: phone || null,
      role,
      specialization: specialization || null,
    });
    return sendSuccess(res, 201, 'User created successfully.', created);
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await userModel.updateUserRoleOrStatus(id, req.body);
    if (!updated) {
      return sendError(res, 404, 'User not found.');
    }
    return sendSuccess(res, 200, 'User updated.', updated);
  } catch (error) {
    return next(error);
  }
};

const removeUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id) {
      return sendError(res, 400, 'You cannot delete your own admin account.');
    }
    const deleted = await userModel.deleteUser(id);
    if (!deleted) {
      return sendError(res, 404, 'User not found.');
    }
    return sendSuccess(res, 200, 'User deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboard,
  listUsers,
  listMechanics,
  createUserByAdmin,
  updateUser,
  removeUser,
};
