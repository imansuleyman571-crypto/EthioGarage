import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { getPayments, payInvoice } from '../../services/paymentService';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const PaymentsPage = () => {
  const { data: payments, loading, error, reload } = useFetch(getPayments, []);
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState('Card');
  const [feedback, setFeedback] = useState('');

  const handlePay = async (e) => {
    e.preventDefault();
    await payInvoice(selected.id, { payment_method: method, payment_status: 'Paid' });
    setSelected(null);
    setFeedback('Payment completed! Transaction receipt generated.');
    await reload();
  };

  if (loading) return <LoadingSpinner text="Loading invoices and payments..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payments & Invoices</h1>
          <p>Review service invoices and complete payments securely.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card">
        {payments.length === 0 ? (
          <EmptyState title="No invoices found" subtitle="Invoices are automatically created when services are booked." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Transaction Ref</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>INV-{String(p.id).padStart(4, '0')}</td>
                    <td>{p.make} {p.model} ({p.license_plate})</td>
                    <td>{p.service_name}</td>
                    <td><strong>${Number(p.amount).toFixed(2)}</strong></td>
                    <td>{p.payment_method}</td>
                    <td><StatusBadge status={p.payment_status} /></td>
                    <td>{p.transaction_ref || '—'}</td>
                    <td>
                      {p.payment_status === 'Unpaid' ? (
                        <button type="button" className="btn btn-success btn-sm" onClick={() => setSelected(p)}>
                          <CreditCard size={14} /> Pay Now
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={Boolean(selected)} title="Complete Payment" onClose={() => setSelected(null)}>
        {selected && (
          <form onSubmit={handlePay}>
            <p style={{ marginBottom: 14, color: 'var(--text-secondary)' }}>
              Paying <strong>${Number(selected.amount).toFixed(2)}</strong> for{' '}
              <strong>{selected.service_name}</strong> ({selected.make} {selected.model}).
            </p>
            <div className="form-group">
              <label>Payment Method</label>
              <select className="form-control" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="Card">Credit / Debit Card</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash at Workshop</option>
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success">
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default PaymentsPage;
