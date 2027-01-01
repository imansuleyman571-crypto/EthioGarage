const { pool } = require('../config/db');

const BASE_REPAIR_SELECT = `
  SELECT r.*,
         b.owner_id, b.vehicle_id, b.preferred_date, b.status AS booking_status, b.total_cost,
         v.make, v.model, v.year, v.license_plate, v.mileage,
         s.name AS service_name, s.base_price,
         u.full_name AS owner_name,
         m.full_name AS mechanic_name
  FROM repairs r
  JOIN bookings b ON r.booking_id = b.id
  JOIN vehicles v ON b.vehicle_id = v.id
  JOIN service_catalog s ON b.service_id = s.id
  JOIN users u ON b.owner_id = u.id
  LEFT JOIN users m ON r.mechanic_id = m.id
`;

const getAllRepairs = async () => {
  const [rows] = await pool.query(`${BASE_REPAIR_SELECT} ORDER BY r.updated_at DESC`);
  return rows;
};

const getRepairsByOwner = async (ownerId) => {
  const [rows] = await pool.query(`${BASE_REPAIR_SELECT} WHERE b.owner_id = ? ORDER BY r.updated_at DESC`, [ownerId]);
  return rows;
};

const getRepairsByMechanic = async (mechanicId) => {
  const [rows] = await pool.query(`${BASE_REPAIR_SELECT} WHERE r.mechanic_id = ? ORDER BY r.updated_at DESC`, [mechanicId]);
  return rows;
};

const getRepairById = async (id) => {
  const [rows] = await pool.query(`${BASE_REPAIR_SELECT} WHERE r.id = ?`, [id]);
  return rows[0] || null;
};

const updateRepair = async (id, { stage, diagnosis_notes, parts_used, labor_cost, parts_cost }) => {
  const existing = await getRepairById(id);
  if (!existing) return null;

  const nextLabor = labor_cost !== undefined ? Number(labor_cost) : Number(existing.labor_cost);
  const nextParts = parts_cost !== undefined ? Number(parts_cost) : Number(existing.parts_cost);
  const nextStage = stage || existing.stage;

  await pool.query(
    `UPDATE repairs
     SET stage = ?, diagnosis_notes = ?, parts_used = ?, labor_cost = ?, parts_cost = ?
     WHERE id = ?`,
    [
      nextStage,
      diagnosis_notes !== undefined ? diagnosis_notes : existing.diagnosis_notes,
      parts_used !== undefined ? parts_used : existing.parts_used,
      nextLabor,
      nextParts,
      id,
    ]
  );

  // Sync booking status & cost when repair progresses
  const calculatedTotal = nextLabor + nextParts > 0 ? nextLabor + nextParts : Number(existing.base_price);
  let bookingStatus = existing.booking_status;
  if (nextStage === 'Completed') {
    bookingStatus = 'Completed';
  } else if (nextStage === 'Diagnosing' || nextStage === 'In Progress' || nextStage === 'Quality Check') {
    bookingStatus = 'In Progress';
  }

  await pool.query('UPDATE bookings SET status = ?, total_cost = ? WHERE id = ?', [
    bookingStatus,
    calculatedTotal,
    existing.booking_id,
  ]);
  await pool.query("UPDATE payments SET amount = ? WHERE booking_id = ? AND payment_status = 'Unpaid'", [
    calculatedTotal,
    existing.booking_id,
  ]);

  // If completed, record in service_history if not already recorded for this booking
  if (nextStage === 'Completed') {
    const [hist] = await pool.query('SELECT id FROM service_history WHERE booking_id = ?', [existing.booking_id]);
    if (hist.length === 0) {
      await pool.query(
        `INSERT INTO service_history (vehicle_id, booking_id, service_name, mechanic_name, mileage_at_service, service_date, summary, total_cost)
         VALUES (?, ?, ?, ?, ?, CURDATE(), ?, ?)`,
        [
          existing.vehicle_id,
          existing.booking_id,
          existing.service_name,
          existing.mechanic_name || 'Workshop Team',
          existing.mileage || 0,
          diagnosis_notes || existing.diagnosis_notes || 'Service completed.',
          calculatedTotal,
        ]
      );
    }
  }

  return getRepairById(id);
};

module.exports = {
  getAllRepairs,
  getRepairsByOwner,
  getRepairsByMechanic,
  getRepairById,
  updateRepair,
};
