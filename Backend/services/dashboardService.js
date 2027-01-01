const { pool } = require('../config/db');

const getOwnerDashboardStats = async (ownerId) => {
  const [[vehicleCount]] = await pool.query('SELECT COUNT(*) AS count FROM vehicles WHERE owner_id = ?', [ownerId]);
  const [[bookingStats]] = await pool.query(
    `SELECT
       COUNT(*) AS totalBookings,
       SUM(CASE WHEN status IN ('Pending', 'Approved', 'In Progress') THEN 1 ELSE 0 END) AS activeBookings,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedBookings
     FROM bookings WHERE owner_id = ?`,
    [ownerId]
  );
  const [[paymentStats]] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS totalSpent,
       COALESCE(SUM(CASE WHEN payment_status = 'Unpaid' THEN amount ELSE 0 END), 0) AS pendingAmount
     FROM payments WHERE owner_id = ?`,
    [ownerId]
  );
  const [[reminderCount]] = await pool.query(
    "SELECT COUNT(*) AS count FROM maintenance_reminders WHERE owner_id = ? AND status != 'Completed'",
    [ownerId]
  );

  return {
    vehicles: vehicleCount.count,
    totalBookings: bookingStats.totalBookings || 0,
    activeBookings: bookingStats.activeBookings || 0,
    completedBookings: bookingStats.completedBookings || 0,
    totalSpent: Number(paymentStats.totalSpent || 0),
    pendingAmount: Number(paymentStats.pendingAmount || 0),
    upcomingReminders: reminderCount.count || 0,
  };
};

const getMechanicDashboardStats = async (mechanicId) => {
  const [[repairStats]] = await pool.query(
    `SELECT
       COUNT(*) AS totalAssigned,
       SUM(CASE WHEN stage IN ('Pending', 'Diagnosing', 'In Progress', 'Quality Check') THEN 1 ELSE 0 END) AS activeJobs,
       SUM(CASE WHEN stage = 'Completed' THEN 1 ELSE 0 END) AS completedJobs
     FROM repairs WHERE mechanic_id = ?`,
    [mechanicId]
  );

  return {
    totalAssigned: repairStats.totalAssigned || 0,
    activeJobs: repairStats.activeJobs || 0,
    completedJobs: repairStats.completedJobs || 0,
  };
};

const getAdminDashboardStats = async () => {
  const [[userStats]] = await pool.query(
    `SELECT
       COUNT(*) AS totalUsers,
       SUM(CASE WHEN role = 'owner' THEN 1 ELSE 0 END) AS totalOwners,
       SUM(CASE WHEN role = 'mechanic' THEN 1 ELSE 0 END) AS totalMechanics
     FROM users`
  );
  const [[vehicleCount]] = await pool.query('SELECT COUNT(*) AS count FROM vehicles');
  const [[bookingStats]] = await pool.query(
    `SELECT
       COUNT(*) AS totalBookings,
       SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingBookings,
       SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressBookings,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedBookings
     FROM bookings`
  );
  const [[revenueStats]] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS totalRevenue,
       COALESCE(SUM(CASE WHEN payment_status = 'Unpaid' THEN amount ELSE 0 END), 0) AS unpaidTotal
     FROM payments`
  );

  return {
    totalUsers: userStats.totalUsers || 0,
    totalOwners: userStats.totalOwners || 0,
    totalMechanics: userStats.totalMechanics || 0,
    totalVehicles: vehicleCount.count || 0,
    totalBookings: bookingStats.totalBookings || 0,
    pendingBookings: bookingStats.pendingBookings || 0,
    inProgressBookings: bookingStats.inProgressBookings || 0,
    completedBookings: bookingStats.completedBookings || 0,
    totalRevenue: Number(revenueStats.totalRevenue || 0),
    unpaidTotal: Number(revenueStats.unpaidTotal || 0),
  };
};

module.exports = {
  getOwnerDashboardStats,
  getMechanicDashboardStats,
  getAdminDashboardStats,
};
