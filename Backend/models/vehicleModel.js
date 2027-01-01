const { pool } = require('../config/db');

const getVehiclesByOwner = async (ownerId) => {
  const [rows] = await pool.query(
    'SELECT * FROM vehicles WHERE owner_id = ? ORDER BY created_at DESC',
    [ownerId]
  );
  return rows;
};

const getAllVehicles = async () => {
  const [rows] = await pool.query(
    `SELECT v.*, u.full_name AS owner_name, u.email AS owner_email
     FROM vehicles v
     JOIN users u ON v.owner_id = u.id
     ORDER BY v.created_at DESC`
  );
  return rows;
};

const getVehicleById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [id]);
  return rows[0] || null;
};

const createVehicle = async ({ owner_id, make, model, year, license_plate, vin, mileage, fuel_type, color }) => {
  const [result] = await pool.query(
    `INSERT INTO vehicles (owner_id, make, model, year, license_plate, vin, mileage, fuel_type, color)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [owner_id, make, model, Number(year), license_plate, vin || null, Number(mileage) || 0, fuel_type || 'Petrol', color || 'Silver']
  );
  return getVehicleById(result.insertId);
};

const updateVehicle = async (id, { make, model, year, license_plate, vin, mileage, fuel_type, color }) => {
  await pool.query(
    `UPDATE vehicles
     SET make = ?, model = ?, year = ?, license_plate = ?, vin = ?, mileage = ?, fuel_type = ?, color = ?
     WHERE id = ?`,
    [make, model, Number(year), license_plate, vin || null, Number(mileage) || 0, fuel_type || 'Petrol', color || 'Silver', id]
  );
  return getVehicleById(id);
};

const deleteVehicle = async (id) => {
  const [result] = await pool.query('DELETE FROM vehicles WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getVehiclesByOwner,
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
