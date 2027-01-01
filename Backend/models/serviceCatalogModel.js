const { pool } = require('../config/db');

const getAllServices = async () => {
  const [rows] = await pool.query('SELECT * FROM service_catalog ORDER BY name ASC');
  return rows;
};

const getServiceById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM service_catalog WHERE id = ?', [id]);
  return rows[0] || null;
};

const createService = async ({ name, description, base_price, estimated_hours }) => {
  const [result] = await pool.query(
    'INSERT INTO service_catalog (name, description, base_price, estimated_hours) VALUES (?, ?, ?, ?)',
    [name, description || '', Number(base_price) || 0, Number(estimated_hours) || 1]
  );
  return getServiceById(result.insertId);
};

const updateService = async (id, { name, description, base_price, estimated_hours }) => {
  await pool.query(
    'UPDATE service_catalog SET name = ?, description = ?, base_price = ?, estimated_hours = ? WHERE id = ?',
    [name, description || '', Number(base_price) || 0, Number(estimated_hours) || 1, id]
  );
  return getServiceById(id);
};

const deleteService = async (id) => {
  const [result] = await pool.query('DELETE FROM service_catalog WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
