const { pool } = require('../config/db');

const BASE_REMINDER_SELECT = `
  SELECT mr.*, v.make, v.model, v.year, v.license_plate, v.mileage AS current_mileage, u.full_name AS owner_name
  FROM maintenance_reminders mr
  JOIN vehicles v ON mr.vehicle_id = v.id
  JOIN users u ON mr.owner_id = u.id
`;

const getAllReminders = async () => {
  const [rows] = await pool.query(`${BASE_REMINDER_SELECT} ORDER BY mr.due_date ASC`);
  return rows;
};

const getRemindersByOwner = async (ownerId) => {
  const [rows] = await pool.query(`${BASE_REMINDER_SELECT} WHERE mr.owner_id = ? ORDER BY mr.due_date ASC`, [ownerId]);
  return rows;
};

const getReminderById = async (id) => {
  const [rows] = await pool.query(`${BASE_REMINDER_SELECT} WHERE mr.id = ?`, [id]);
  return rows[0] || null;
};

const createReminder = async ({ vehicle_id, owner_id, title, due_date, due_mileage, status, notes }) => {
  const [result] = await pool.query(
    `INSERT INTO maintenance_reminders (vehicle_id, owner_id, title, due_date, due_mileage, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [vehicle_id, owner_id, title, due_date, due_mileage ? Number(due_mileage) : null, status || 'Upcoming', notes || '']
  );
  return getReminderById(result.insertId);
};

const updateReminder = async (id, { title, due_date, due_mileage, status, notes }) => {
  await pool.query(
    `UPDATE maintenance_reminders
     SET title = COALESCE(?, title),
         due_date = COALESCE(?, due_date),
         due_mileage = COALESCE(?, due_mileage),
         status = COALESCE(?, status),
         notes = COALESCE(?, notes)
     WHERE id = ?`,
    [title ?? null, due_date ?? null, due_mileage ?? null, status ?? null, notes ?? null, id]
  );
  return getReminderById(id);
};

const deleteReminder = async (id) => {
  const [result] = await pool.query('DELETE FROM maintenance_reminders WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getAllReminders,
  getRemindersByOwner,
  getReminderById,
  createReminder,
  updateReminder,
  deleteReminder,
};
