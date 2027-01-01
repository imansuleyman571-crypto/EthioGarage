import { Link } from 'react-router-dom';
import { Car, CalendarCheck, CreditCard, Bell, Plus } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getDashboardStats } from '../../services/adminService';
import { getBookings } from '../../services/bookingService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const OwnerDashboard = () => {
  const { data: stats, loading: statsLoading, error } = useFetch(getDashboardStats, []);
  const { data: bookings, loading: bookingsLoading } = useFetch(getBookings, []);

  if (statsLoading || bookingsLoading) return <LoadingSpinner text="Loading your dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Vehicle Owner Dashboard</h1>
          <p>Overview of your vehicles, service bookings, and upcoming maintenance.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/vehicles" className="btn btn-secondary">
            <Car size={16} /> My Vehicles
          </Link>
          <Link to="/bookings" className="btn btn-primary">
            <Plus size={16} /> Book Service
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard title="Registered Vehicles" value={stats.vehicles || 0} icon={Car} tone="blue" />
        <StatCard title="Active Bookings" value={stats.activeBookings || 0} icon={CalendarCheck} tone="sky" />
        <StatCard
          title="Pending Payments"
          value={`$${Number(stats.pendingAmount || 0).toFixed(2)}`}
          icon={CreditCard}
          tone="amber"
        />
        <StatCard title="Active Reminders" value={stats.upcomingReminders || 0} icon={Bell} tone="green" />
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Recent Service Bookings</h3>
          <Link to="/bookings" style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600 }}>
            View All
          </Link>
        </div>

        {bookings.length === 0 ? (
          <EmptyState title="No bookings yet" subtitle="Book your first vehicle maintenance appointment." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Date & Time</th>
                  <th>Mechanic</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.make} {b.model}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{b.license_plate}</div>
                    </td>
                    <td>{b.service_name}</td>
                    <td>{String(b.preferred_date).slice(0, 10)} at {b.preferred_time}</td>
                    <td>{b.mechanic_name || 'Unassigned'}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>${Number(b.total_cost).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
