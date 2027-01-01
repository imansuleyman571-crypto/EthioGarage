import { useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { getServiceHistory } from '../../services/historyService';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const ServiceHistoryPage = () => {
  const { data: history, loading, error } = useFetch(getServiceHistory, []);
  const [search, setSearch] = useState('');

  const filtered = history.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.make.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      item.license_plate.toLowerCase().includes(q) ||
      item.service_name.toLowerCase().includes(q)
    );
  });

  if (loading) return <LoadingSpinner text="Loading service history..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Service History</h1>
          <p>Complete log of all completed maintenance and repair records.</p>
        </div>
        <input
          type="search"
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Search by vehicle, plate, or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState title="No service history" subtitle="Completed repairs will automatically appear here." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Service Performed</th>
                  <th>Mechanic</th>
                  <th>Mileage</th>
                  <th>Summary</th>
                  <th>Cost</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>{String(item.service_date).slice(0, 10)}</td>
                    <td>
                      <strong>{item.year} {item.make} {item.model}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{item.license_plate}</div>
                    </td>
                    <td>{item.service_name}</td>
                    <td>{item.mechanic_name}</td>
                    <td>{Number(item.mileage_at_service).toLocaleString()} mi</td>
                    <td style={{ maxWidth: 260 }}>{item.summary}</td>
                    <td><strong>${Number(item.total_cost).toFixed(2)}</strong></td>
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

export default ServiceHistoryPage;
