import { Link } from 'react-router-dom';
import { Wrench, ClipboardCheck, CheckCircle2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getDashboardStats } from '../../services/adminService';
import { getRepairs } from '../../services/repairService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const MechanicDashboard = () => {
  const { data: stats, loading: statsLoading, error } = useFetch(getDashboardStats, []);
  const { data: repairs, loading: repairsLoading } = useFetch(getRepairs, []);

  if (statsLoading || repairsLoading) return <LoadingSpinner text="Loading mechanic workspace..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mechanic Workspace</h1>
          <p>Manage assigned repair jobs and update live service progress.</p>
        </div>
        <Link to="/repairs" className="btn btn-primary">
          <Wrench size={16} /> Open Repair Queue
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard title="Total Assigned Jobs" value={stats.totalAssigned || 0} icon={ClipboardCheck} tone="blue" />
        <StatCard title="Active Repairs" value={stats.activeJobs || 0} icon={Wrench} tone="amber" />
        <StatCard title="Completed Repairs" value={stats.completedJobs || 0} icon={CheckCircle2} tone="green" />
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Assigned Repair Jobs</h3>
          <Link to="/repairs" style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600 }}>
            Update Repairs
          </Link>
        </div>

        {repairs.length === 0 ? (
          <EmptyState title="No assigned jobs" subtitle="Bookings assigned to you by an admin will appear here." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Owner</th>
                  <th>Service</th>
                  <th>Stage</th>
                  <th>Diagnosis Notes</th>
                </tr>
              </thead>
              <tbody>
                {repairs.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.make} {r.model}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{r.license_plate}</div>
                    </td>
                    <td>{r.owner_name}</td>
                    <td>{r.service_name}</td>
                    <td><StatusBadge status={r.stage} /></td>
                    <td style={{ maxWidth: 280 }}>{r.diagnosis_notes || '—'}</td>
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

export default MechanicDashboard;
