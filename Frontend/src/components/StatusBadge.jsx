const STATUS_MAP = {
  Completed: 'badge-success',
  Paid: 'badge-success',
  Approved: 'badge-info',
  'In Progress': 'badge-info',
  Diagnosing: 'badge-warning',
  'Quality Check': 'badge-info',
  Pending: 'badge-warning',
  'Due Soon': 'badge-warning',
  Upcoming: 'badge-info',
  Unpaid: 'badge-warning',
  Overdue: 'badge-danger',
  Cancelled: 'badge-danger',
  Refunded: 'badge-neutral',
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_MAP[status] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export default StatusBadge;
