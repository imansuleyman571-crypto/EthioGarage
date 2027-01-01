import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { getRepairs, updateRepair } from '../../services/repairService';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const STAGES = ['Pending', 'Diagnosing', 'In Progress', 'Quality Check', 'Completed'];

const RepairsPage = () => {
  const { user } = useAuth();
  const { data: repairs, loading, error, reload } = useFetch(getRepairs, []);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [form, setForm] = useState({
    stage: 'Pending',
    diagnosis_notes: '',
    parts_used: '',
    labor_cost: 0,
    parts_cost: 0,
  });

  const canEdit = user?.role === 'mechanic' || user?.role === 'admin';

  const openUpdate = (repair) => {
    setSelected(repair);
    setForm({
      stage: repair.stage,
      diagnosis_notes: repair.diagnosis_notes || '',
      parts_used: repair.parts_used || '',
      labor_cost: Number(repair.labor_cost || 0),
      parts_cost: Number(repair.parts_cost || 0),
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updateRepair(selected.id, form);
    setSelected(null);
    setFeedback('Repair tracking updated successfully.');
    await reload();
  };

  if (loading) return <LoadingSpinner text="Loading repair tracking..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Repair Tracking</h1>
          <p>Real-time workshop progress from diagnosis to quality check and completion.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {repairs.length === 0 ? (
        <div className="card">
          <EmptyState title="No repair jobs" subtitle="Active and completed repair jobs will appear here." />
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {repairs.map((r) => {
            const currentIdx = STAGES.indexOf(r.stage);
            return (
              <div key={r.id} className="card">
                <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ marginBottom: 2 }}>
                      {r.year} {r.make} {r.model} ({r.license_plate}) — {r.service_name}
                    </h3>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Owner: {r.owner_name} • Mechanic: {r.mechanic_name || 'Awaiting Assignment'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <StatusBadge status={r.stage} />
                    {canEdit && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openUpdate(r)}>
                        <Wrench size={14} /> Update Progress
                      </button>
                    )}
                  </div>
                </div>

                <div className="pipeline-steps" style={{ marginBottom: 14 }}>
                  {STAGES.map((stage, idx) => (
                    <span
                      key={stage}
                      className={`pipeline-step ${
                        idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : ''
                      }`}
                    >
                      {stage}
                    </span>
                  ))}
                </div>

                <div className="form-grid" style={{ fontSize: '0.88rem' }}>
                  <div>
                    <strong>Diagnosis Notes:</strong>
                    <p style={{ color: 'var(--text-secondary)' }}>{r.diagnosis_notes || 'No notes yet.'}</p>
                  </div>
                  <div>
                    <strong>Parts Used:</strong>
                    <p style={{ color: 'var(--text-secondary)' }}>{r.parts_used || 'None recorded.'}</p>
                  </div>
                  <div>
                    <strong>Labor Cost:</strong> ${Number(r.labor_cost || 0).toFixed(2)} |{' '}
                    <strong>Parts Cost:</strong> ${Number(r.parts_cost || 0).toFixed(2)}
                  </div>
                  <div>
                    <strong>Total Estimate:</strong> ${Number(r.total_cost || r.base_price || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={Boolean(selected)} title="Update Repair Job" onClose={() => setSelected(null)}>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Repair Stage</label>
              <select
                className="form-control"
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label>Diagnosis & Work Notes</label>
              <textarea
                rows="3"
                className="form-control"
                value={form.diagnosis_notes}
                onChange={(e) => setForm({ ...form, diagnosis_notes: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label>Parts Replaced / Used</label>
              <input
                className="form-control"
                value={form.parts_used}
                onChange={(e) => setForm({ ...form, parts_used: e.target.value })}
                placeholder="e.g. Oil Filter, 5W-30 Synthetic Oil"
              />
            </div>
            <div className="form-group">
              <label>Labor Cost ($)</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                value={form.labor_cost}
                onChange={(e) => setForm({ ...form, labor_cost: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Parts Cost ($)</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                value={form.parts_cost}
                onChange={(e) => setForm({ ...form, parts_cost: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RepairsPage;
