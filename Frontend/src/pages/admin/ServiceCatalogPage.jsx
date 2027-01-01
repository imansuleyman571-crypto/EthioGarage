import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import {
  getServiceCatalog,
  createServiceItem,
  updateServiceItem,
  deleteServiceItem,
} from '../../services/adminService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

const INITIAL = { name: '', description: '', base_price: '', estimated_hours: 1 };

const ServiceCatalogPage = () => {
  const { data: services, loading, error, reload } = useFetch(getServiceCatalog, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [feedback, setFeedback] = useState('');

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL);
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditing(svc);
    setForm({
      name: svc.name,
      description: svc.description || '',
      base_price: svc.base_price,
      estimated_hours: svc.estimated_hours,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await updateServiceItem(editing.id, form);
      setFeedback('Service updated.');
    } else {
      await createServiceItem(form);
      setFeedback('Service added to catalog.');
    }
    setModalOpen(false);
    await reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service from the catalog?')) return;
    await deleteServiceItem(id);
    setFeedback('Service deleted.');
    await reload();
  };

  if (loading) return <LoadingSpinner text="Loading service catalog..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Service Catalog</h1>
          <p>Configure maintenance packages, base pricing, and estimated duration.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Service
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Description</th>
                <th>Base Price</th>
                <th>Est. Hours</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td style={{ maxWidth: 340 }}>{s.description}</td>
                  <td>${Number(s.base_price).toFixed(2)}</td>
                  <td>{s.estimated_hours} hrs</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} title={editing ? 'Edit Service' : 'Add Service'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Service Name</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Base Price ($)</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                value={form.base_price}
                onChange={(e) => setForm({ ...form, base_price: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Estimated Hours</label>
              <input
                type="number"
                step="0.5"
                className="form-control"
                value={form.estimated_hours}
                onChange={(e) => setForm({ ...form, estimated_hours: e.target.value })}
                required
              />
            </div>
            <div className="form-group full">
              <label>Description</label>
              <textarea
                rows="3"
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Service
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServiceCatalogPage;
