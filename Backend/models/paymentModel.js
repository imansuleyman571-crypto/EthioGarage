const { pool } = require('../config/db');

const BASE_PAYMENT_SELECT = `
  SELECT p.*,
         b.preferred_date, b.status AS booking_status,
         s.name AS service_name,
         v.make, v.model, v.license_plate,
         u.full_name AS owner_name
  FROM payments p
  JOIN bookings b ON p.booking_id = b.id
  JOIN service_catalog s ON b.service_id = s.id
  JOIN vehicles v ON b.vehicle_id = v.id
  JOIN users u ON p.owner_id = u.id
`;

const getAllPayments = async () => {
  const [rows] = await pool.query(`${BASE_PAYMENT_SELECT} ORDER BY p.created_at DESC`);
  return rows;
};

const getPaymentsByOwner = async (ownerId) => {
  const [rows] = await pool.query(`${BASE_PAYMENT_SELECT} WHERE p.owner_id = ? ORDER BY p.created_at DESC`, [ownerId]);
  return rows;
};

const getPaymentById = async (id) => {
  const [rows] = await pool.query(`${BASE_PAYMENT_SELECT} WHERE p.id = ?`, [id]);
  return rows[0] || null;
};

const processPayment = async (id, { payment_method = 'Card', payment_status = 'Paid' }) => {
  const txnRef = payment_status === 'Paid' ? `TXN-${Date.now()}-${id}` : null;
  const paidAt = payment_status === 'Paid' ? new Date() : null;

  await pool.query(
    'UPDATE payments SET payment_method = ?, payment_status = ?, transaction_ref = COALESCE(?, transaction_ref), paid_at = ? WHERE id = ?',
    [payment_method, payment_status, txnRef, paidAt, id]
  );
  return getPaymentById(id);
};

module.exports = {
  getAllPayments,
  getPaymentsByOwner,
  getPaymentById,
  processPayment,
};
