const { pool } = require('../config/db');

const findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, full_name, email, phone, role, specialization, is_active, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const createUser = async ({ full_name, email, password_hash, phone, role = 'owner', specialization = null }) => {
  const [result] = await pool.query(
    'INSERT INTO users (full_name, email, password_hash, phone, role, specialization) VALUES (?, ?, ?, ?, ?, ?)',
    [full_name, email, password_hash, phone || null, role, specialization]
  );
  return findById(result.insertId);
};

const getAllUsers = async () => {
  const [rows] = await pool.query(
    'SELECT id, full_name, email, phone, role, specialization, is_active, created_at FROM users ORDER BY created_at DESC'
  );
  return rows;
};

const getMechanics = async () => {
  const [rows] = await pool.query(
    "SELECT id, full_name, email, phone, specialization, is_active FROM users WHERE role = 'mechanic' AND is_active = 1 ORDER BY full_name ASC"
  );
  return rows;
};

const updateUserRoleOrStatus = async (id, { role, is_active, specialization }) => {
  await pool.query(
    'UPDATE users SET role = COALESCE(?, role), is_active = COALESCE(?, is_active), specialization = COALESCE(?, specialization) WHERE id = ?',
    [role ?? null, is_active ?? null, specialization ?? null, id]
  );
  return findById(id);
};

const deleteUser = async (id) => {
  const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  findByEmail,
  findById,
  createUser,
  getAllUsers,
  getMechanics,
  updateUserRoleOrStatus,
  deleteUser,
};
