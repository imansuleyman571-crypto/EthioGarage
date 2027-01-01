import { useState } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getReminders, createReminder, updateReminder, deleteReminder } from '../../services/reminderService';
import { getVehicles } from '../../services/vehicleService';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const RemindersPage = () => {
  const { data: reminders, loading, error, reload } = useFetch(getReminders, []);
  const { data: vehicles } = useFetch(getVehicles, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [form, setForm] = useState({
    vehicle_id: '',
    title: '',
    due_date: '',
    due_mileage: '',
    notes: '',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    await createReminder(form);
    setModalOpen(false);
    setForm({ vehicle_id: '', title: '', due_date: '', due_mileage: '', notes: '' });
    setFeedback('Maintenance reminder added.');
    await reload();
  };

  const handleComplete = async (id) => {
    await updateReminder(id, { status: 'Completed' });
    setFeedback('Reminder marked as completed.');
    await reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reminder?')) return;
    await deleteReminder(id);
    setFeedback('Reminder deleted.');
    await reload();
  };

  if (loading) return <LoadingSpinner text="Loading maintenance reminders..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Maintenance Reminders</h1>
          <p>Stay ahead of oil changes, tire rotations, and scheduled inspections.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add Reminder
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        {reminders.length === 0 ? (
          <EmptyState title="No reminders set" subtitle="Create a reminder so you never miss scheduled maintenance." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reminder</th>
                  <th>Vehicle</th>
                  <th>Due Date</th>
                  <th>Target Mileage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reminders.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.title}</strong>
                      {r.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{r.notes}</div>}
                    </td>
                    <td>{r.make} {r.model} ({r.license_plate})</td>
                    <td>{String(r.due_date).slice(0, 10)}</td>
                    <td>{r.due_mileage ? `${Number(r.due_mileage).toLocaleString()} mi` : '—'}</td>
                    <td><StatusBadge status={r.computed_status || r.status} /></td>
                    <td>
                      <div className="table-actions">
                        {r.status !== 'Completed' && (
                          <button type="button" className="btn btn-success btn-sm" onClick={() => handleComplete(r.id)}>
                            <Check size={14} /> Done
                          </button>
                        )}
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Add Maintenance Reminder" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Vehicle</label>
              <select
                className="form-control"
                value={form.vehicle_id}
                onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                required
              >
                <option value="">-- Select vehicle --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.year} {v.make} {v.model} ({v.license_plate})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label>Reminder Title</label>
              <input
                className="form-control"
                placeholder="e.g. Oil & Filter Change"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                className="form-control"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Due Mileage (Optional)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 50000"
                value={form.due_mileage}
                onChange={(e) => setForm({ ...form, due_mileage: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label>Notes</label>
              <textarea
                rows="2"
                className="form-control"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Reminder
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RemindersPage;
