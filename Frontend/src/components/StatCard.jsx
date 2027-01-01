const StatCard = ({ title, value, icon: Icon, tone = 'blue' }) => {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
      {Icon && (
        <div className={`stat-icon ${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
