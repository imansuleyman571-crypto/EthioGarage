import { Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Navbar = ({ onToggleSidebar }) => {
  const { user } = useAuth();

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
        <span className="topbar-brand-text">
          EthioGarage • Vehicle Maintenance & Service Portal
        </span>
      </div>

      <div className="topbar-user">
        <div className="user-pill">
          <div className="user-meta">
            <strong>{user?.full_name}</strong>
            <span>{user?.role}</span>
          </div>
          <div className="user-avatar">{initials}</div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
