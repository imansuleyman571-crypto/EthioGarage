import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../../services/vehicleService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const INITIAL_FORM = {
  make: '',
  model: '',
  year: new Date().getFullYear(),
  license_plate: '',
  vin: '',
  mileage: 0,
  fuel_type: 'Petrol',
  color: 'Silver',
};

const VehiclesPage = () => {
  const { data: vehicles, loading, error, reload } = useFetch(getVehicles, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (vehicle) => {
    setEditing(vehicle);
    setForm({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      license_plate: vehicle.license_plate,
      vin: vehicle.vin || '',
      mileage: vehicle.mileage,
      fuel_type: vehicle.fuel_type,
      color: vehicle.color || 'Silver',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateVehicle(editing.id, form);
        setFeedback('Vehicle updated successfully.');
      } else {
        await createVehicle(form);
        setFeedback('Vehicle added successfully.');
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle and its associated records?')) return;
    try {
      await deleteVehicle(id);
      setFeedback('Vehicle deleted.');
      await reload();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading vehicles..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Vehicle Management</h1>
          <p>Register and manage vehicles, mileage, and specifications.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        {vehicles.length === 0 ? (
          <EmptyState title="No vehicles registered" subtitle="Click 'Add Vehicle' to register your first vehicle." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>License Plate</th>
                  <th>Year</th>
                  <th>Mileage</th>
                  <th>Fuel</th>
                  <th>Color</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.make} {v.model}</strong>
                      {v.owner_name && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Owner: {v.owner_name}</div>
                      )}
                    </td>
                    <td>{v.license_plate}</td>
                    <td>{v.year}</td>
                    <td>{Number(v.mileage).toLocaleString()} mi</td>
                    <td>{v.fuel_type}</td>
                    <td>{v.color}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(v)}>
                          <Pencil size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>
                          <Trash2 size={14} /> Delete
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

      <Modal isOpen={modalOpen} title={editing ? 'Edit Vehicle' : 'Register New Vehicle'} onClose={() => setModalOpen(false)}>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Make</label>
              <input
                className="form-control"
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                placeholder="e.g. Toyota"
                required
              />
            </div>
            <div className="form-group">
              <label>Model</label>
              <input
                className="form-control"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="e.g. Camry"
                required
              />
            </div>
            <div className="form-group">
              <label>Year</label>
              <input
                type="number"
                className="form-control"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                min="1980"
                max="2030"
                required
              />
            </div>
            <div className="form-group">
              <label>License Plate</label>
              <input
                className="form-control"
                value={form.license_plate}
                onChange={(e) => setForm({ ...form, license_plate: e.target.value })}
                placeholder="e.g. ABC-4821"
                required
              />
            </div>
            <div className="form-group">
              <label>Mileage</label>
              <input
                type="number"
                className="form-control"
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Fuel Type</label>
              <select
                className="form-control"
                value={form.fuel_type}
                onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>
            <div className="form-group">
              <label>Color</label>
              <input
                className="form-control"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>VIN (Optional)</label>
              <input
                className="form-control"
                value={form.vin}
                onChange={(e) => setForm({ ...form, vin: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VehiclesPage;
