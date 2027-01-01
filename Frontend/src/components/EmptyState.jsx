const EmptyState = ({ title = 'No records found', subtitle = 'Nothing to display yet.' }) => {
  return (
    <div className="empty-state">
      <h4 style={{ marginBottom: 4, color: 'var(--text-primary)' }}>{title}</h4>
      <p style={{ fontSize: '0.88rem' }}>{subtitle}</p>
    </div>
  );
};

export default EmptyState;
