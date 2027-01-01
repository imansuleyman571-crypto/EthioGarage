import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/adminService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

const UsersManagementPage = () => {
  const { data: users, loading, error, reload } = useFetch(getAllUsers, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'mechanic',
    specialization: '',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await createUser(form);
      setModalOpen(false);
      setForm({ full_name: '', email: '', phone: '', password: '', role: 'mechanic', specialization: '' });
      setFeedback('User account created.');
      await reload();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const toggleActive = async (u) => {
    await updateUser(u.id, { is_active: u.is_active ? 0 : 1 });
    setFeedback(`Updated status for ${u.full_name}.`);
    await reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await deleteUser(id);
      setFeedback('User deleted.');
      await reload();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading users..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Users & Mechanics</h1>
          <p>Manage vehicle owners, workshop mechanics, and administrator accounts.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add User / Mechanic
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.full_name}</strong></td>
                  <td>{u.email}</td>
                  <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  <td>{u.specialization || '—'}</td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleActive(u)}>
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} title="Create User Account" onClose={() => setModalOpen(false)}>
        {formError && <div className="alert alert-error">{formError}</div>}
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Full Name</label>
              <input
                className="form-control"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </div>
            <div className="form-group full">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="mechanic">Mechanic</option>
                <option value="owner">Vehicle Owner</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label>Specialization (for Mechanics)</label>
              <input
                className="form-control"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label>Initial Password</label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersManagementPage;
