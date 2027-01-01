import { Link } from 'react-router-dom';
import { Users, Car, CalendarCheck, DollarSign } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getDashboardStats } from '../../services/adminService';
import { getBookings } from '../../services/bookingService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard = () => {
  const { data: stats, loading: statsLoading, error } = useFetch(getDashboardStats, []);
  const { data: bookings, loading: bookingsLoading } = useFetch(getBookings, []);

  if (statsLoading || bookingsLoading) return <LoadingSpinner text="Loading admin overview..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Administrator Dashboard</h1>
          <p>Workshop performance, bookings, mechanics, and revenue overview.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/users" className="btn btn-secondary">
            Manage Users
          </Link>
          <Link to="/bookings" className="btn btn-primary">
            Manage Bookings
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard title="Total Users" value={stats.totalUsers || 0} icon={Users} tone="blue" />
        <StatCard title="Registered Vehicles" value={stats.totalVehicles || 0} icon={Car} tone="sky" />
        <StatCard title="Pending Bookings" value={stats.pendingBookings || 0} icon={CalendarCheck} tone="amber" />
        <StatCard
          title="Collected Revenue"
          value={`$${Number(stats.totalRevenue || 0).toFixed(2)}`}
          icon={DollarSign}
          tone="green"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Latest Workshop Bookings</h3>
          <Link to="/bookings" style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600 }}>
            Assign Mechanics
          </Link>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Owner</th>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Preferred Date</th>
                <th>Mechanic</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.slice(0, 6).map((b) => (
                <tr key={b.id}>
                  <td>{b.owner_name}</td>
                  <td>{b.make} {b.model} ({b.license_plate})</td>
                  <td>{b.service_name}</td>
                  <td>{String(b.preferred_date).slice(0, 10)}</td>
                  <td>{b.mechanic_name || 'Unassigned'}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
