import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarCheck,
  Wrench,
  History,
  CreditCard,
  Bell,
  Users,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'mechanic', 'admin'] },
    { to: '/vehicles', label: 'Vehicles', icon: Car, roles: ['owner', 'admin'] },
    { to: '/bookings', label: 'Service Bookings', icon: CalendarCheck, roles: ['owner', 'mechanic', 'admin'] },
    { to: '/repairs', label: 'Repair Tracking', icon: Wrench, roles: ['owner', 'mechanic', 'admin'] },
    { to: '/history', label: 'Service History', icon: History, roles: ['owner', 'mechanic', 'admin'] },
    { to: '/payments', label: 'Payments', icon: CreditCard, roles: ['owner', 'admin'] },
    { to: '/reminders', label: 'Reminders', icon: Bell, roles: ['owner', 'admin'] },
    { to: '/admin/users', label: 'Users & Mechanics', icon: Users, roles: ['admin'] },
    { to: '/admin/services', label: 'Service Catalog', icon: Settings, roles: ['admin'] },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="sidebar-brand-icon">
            <Wrench size={20} />
          </div>
          <div>
            <h2>EthioGarage</h2>
            <span>Maintenance System</span>
          </div>
        </div>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onClose}
          style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={logout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
