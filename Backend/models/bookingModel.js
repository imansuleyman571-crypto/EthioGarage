const { pool } = require('../config/db');

const BASE_SELECT = `
  SELECT b.*,
         u.full_name AS owner_name, u.phone AS owner_phone,
         v.make, v.model, v.year, v.license_plate, v.mileage,
         s.name AS service_name, s.base_price,
         m.full_name AS mechanic_name,
         r.stage AS repair_stage
  FROM bookings b
  JOIN users u ON b.owner_id = u.id
  JOIN vehicles v ON b.vehicle_id = v.id
  JOIN service_catalog s ON b.service_id = s.id
  LEFT JOIN users m ON b.mechanic_id = m.id
  LEFT JOIN repairs r ON r.booking_id = b.id
`;

const getAllBookings = async () => {
  const [rows] = await pool.query(`${BASE_SELECT} ORDER BY b.created_at DESC`);
  return rows;
};

const getBookingsByOwner = async (ownerId) => {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE b.owner_id = ? ORDER BY b.created_at DESC`, [ownerId]);
  return rows;
};

const getBookingsByMechanic = async (mechanicId) => {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE b.mechanic_id = ? ORDER BY b.preferred_date ASC`, [mechanicId]);
  return rows;
};

const getBookingById = async (id) => {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE b.id = ?`, [id]);
  return rows[0] || null;
};

const createBooking = async ({ owner_id, vehicle_id, service_id, preferred_date, preferred_time, notes, total_cost }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      `INSERT INTO bookings (owner_id, vehicle_id, service_id, preferred_date, preferred_time, status, notes, total_cost)
       VALUES (?, ?, ?, ?, ?, 'Pending', ?, ?)`,
      [owner_id, vehicle_id, service_id, preferred_date, preferred_time, notes || '', Number(total_cost) || 0]
    );
    const bookingId = result.insertId;

    await connection.query(
      `INSERT INTO repairs (booking_id, stage, diagnosis_notes) VALUES (?, 'Pending', 'Booking created, awaiting assignment.')`,
      [bookingId]
    );

    await connection.query(
      `INSERT INTO payments (booking_id, owner_id, amount, payment_status) VALUES (?, ?, ?, 'Unpaid')`,
      [bookingId, owner_id, Number(total_cost) || 0]
    );

    await connection.commit();
    return getBookingById(bookingId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateBooking = async (id, { status, mechanic_id, preferred_date, preferred_time, notes, total_cost }) => {
  await pool.query(
    `UPDATE bookings
     SET status = COALESCE(?, status),
         mechanic_id = COALESCE(?, mechanic_id),
         preferred_date = COALESCE(?, preferred_date),
         preferred_time = COALESCE(?, preferred_time),
         notes = COALESCE(?, notes),
         total_cost = COALESCE(?, total_cost)
     WHERE id = ?`,
    [status ?? null, mechanic_id ?? null, preferred_date ?? null, preferred_time ?? null, notes ?? null, total_cost ?? null, id]
  );

  if (mechanic_id) {
    await pool.query('UPDATE repairs SET mechanic_id = ? WHERE booking_id = ?', [mechanic_id, id]);
  }
  if (total_cost !== undefined && total_cost !== null) {
    await pool.query("UPDATE payments SET amount = ? WHERE booking_id = ? AND payment_status = 'Unpaid'", [Number(total_cost), id]);
  }
  return getBookingById(id);
};

const deleteBooking = async (id) => {
  const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getAllBookings,
  getBookingsByOwner,
  getBookingsByMechanic,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
};
