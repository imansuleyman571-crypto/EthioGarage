const { pool } = require('../config/db');

const getHistoryByOwner = async (ownerId) => {
  const [rows] = await pool.query(
    `SELECT sh.*, v.make, v.model, v.year, v.license_plate
     FROM service_history sh
     JOIN vehicles v ON sh.vehicle_id = v.id
     WHERE v.owner_id = ?
     ORDER BY sh.service_date DESC, sh.created_at DESC`,
    [ownerId]
  );
  return rows;
};

const getAllHistory = async () => {
  const [rows] = await pool.query(
    `SELECT sh.*, v.make, v.model, v.year, v.license_plate, u.full_name AS owner_name
     FROM service_history sh
     JOIN vehicles v ON sh.vehicle_id = v.id
     JOIN users u ON v.owner_id = u.id
     ORDER BY sh.service_date DESC, sh.created_at DESC`
  );
  return rows;
};

const createHistoryEntry = async ({
  vehicle_id,
  booking_id,
  service_name,
  mechanic_name,
  mileage_at_service,
  service_date,
  summary,
  total_cost,
}) => {
  const [result] = await pool.query(
    `INSERT INTO service_history (vehicle_id, booking_id, service_name, mechanic_name, mileage_at_service, service_date, summary, total_cost)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vehicle_id,
      booking_id || null,
      service_name,
      mechanic_name || 'Workshop Team',
      Number(mileage_at_service) || 0,
      service_date,
      summary || '',
      Number(total_cost) || 0,
    ]
  );
  const [rows] = await pool.query('SELECT * FROM service_history WHERE id = ?', [result.insertId]);
  return rows[0];
};

module.exports = {
  getHistoryByOwner,
  getAllHistory,
  createHistoryEntry,
};
