import { useState } from 'react';
import { Plus, Trash2, UserCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { getBookings, createBooking, updateBooking, deleteBooking } from '../../services/bookingService';
import { getVehicles } from '../../services/vehicleService';
import { getServiceCatalog, getMechanics } from '../../services/adminService';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const BookingsPage = () => {
  const { user } = useAuth();
  const { data: bookings, loading, error, reload } = useFetch(getBookings, []);
  const { data: vehicles } = useFetch(getVehicles, []);
  const { data: services } = useFetch(getServiceCatalog, []);
  const { data: mechanics } = useFetch(getMechanics, []);

  const [createOpen, setCreateOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    vehicle_id: '',
    service_id: '',
    preferred_date: '',
    preferred_time: '09:00',
    notes: '',
  });

  const [assignForm, setAssignForm] = useState({
    mechanic_id: '',
    status: 'Approved',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await createBooking(form);
      setCreateOpen(false);
      setForm({ vehicle_id: '', service_id: '', preferred_date: '', preferred_time: '09:00', notes: '' });
      setFeedback('Service booking created successfully.');
      await reload();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create booking.');
    }
  };

  const openAssign = (booking) => {
    setAssignModal(booking);
    setAssignForm({
      mechanic_id: booking.mechanic_id || '',
      status: booking.status === 'Pending' ? 'Approved' : booking.status,
    });
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateBooking(assignModal.id, {
        mechanic_id: assignForm.mechanic_id || null,
        status: assignForm.status,
      });
      setAssignModal(null);
      setFeedback('Booking updated.');
      await reload();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this service booking?')) return;
    await updateBooking(id, { status: 'Cancelled' });
    setFeedback('Booking cancelled.');
    await reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this booking?')) return;
    await deleteBooking(id);
    setFeedback('Booking deleted.');
    await reload();
  };

  const filtered = statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

  if (loading) return <LoadingSpinner text="Loading bookings..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Booking Management</h1>
          <p>Schedule maintenance appointments and track booking approvals.</p>
        </div>
        {(user?.role === 'owner' || user?.role === 'admin') && (
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> New Booking
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card" style={{ marginBottom: 16, padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Filter:</span>
          {['All', 'Pending', 'Approved', 'In Progress', 'Completed', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState title="No bookings found" subtitle="Try changing the filter or create a new booking." />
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
                  <th>Cost</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.make} {b.model}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {b.license_plate} {user?.role !== 'owner' ? `• ${b.owner_name}` : ''}
                      </div>
                    </td>
                    <td>{b.service_name}</td>
                    <td>{String(b.preferred_date).slice(0, 10)} at {b.preferred_time}</td>
                    <td>{b.mechanic_name || 'Unassigned'}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>${Number(b.total_cost).toFixed(2)}</td>
                    <td>
                      <div className="table-actions">
                        {user?.role === 'admin' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openAssign(b)}>
                            <UserCheck size={14} /> Manage
                          </button>
                        )}
                        {b.status === 'Pending' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCancel(b.id)}>
                            Cancel
                          </button>
                        )}
                        {(user?.role === 'admin' || b.status === 'Pending' || b.status === 'Cancelled') && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Booking Modal */}
      <Modal isOpen={createOpen} title="Book Vehicle Service" onClose={() => setCreateOpen(false)}>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Select Vehicle</label>
              <select
                className="form-control"
                value={form.vehicle_id}
                onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                required
              >
                <option value="">-- Choose a vehicle --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.year} {v.make} {v.model} ({v.license_plate})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full">
              <label>Service Type</label>
              <select
                className="form-control"
                value={form.service_id}
                onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                required
              >
                <option value="">-- Choose a service --</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — ${Number(s.base_price).toFixed(2)} ({s.estimated_hours} hrs)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Preferred Date</label>
              <input
                type="date"
                className="form-control"
                value={form.preferred_date}
                onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Preferred Time</label>
              <input
                type="time"
                className="form-control"
                value={form.preferred_time}
                onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                required
              />
            </div>

            <div className="form-group full">
              <label>Issue Description / Notes</label>
              <textarea
                rows="3"
                className="form-control"
                placeholder="Describe any symptoms, noises, or special requests..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Manage / Assign Modal */}
      <Modal isOpen={Boolean(assignModal)} title="Manage & Assign Booking" onClose={() => setAssignModal(null)}>
        <form onSubmit={handleAssignSubmit}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Assign Mechanic</label>
              <select
                className="form-control"
                value={assignForm.mechanic_id}
                onChange={(e) => setAssignForm({ ...assignForm, mechanic_id: e.target.value })}
              >
                <option value="">-- Unassigned --</option>
                {mechanics.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.specialization || 'General'})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label>Booking Status</label>
              <select
                className="form-control"
                value={assignForm.status}
                onChange={(e) => setAssignForm({ ...assignForm, status: e.target.value })}
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setAssignModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BookingsPage;
