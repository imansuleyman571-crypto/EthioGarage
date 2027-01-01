import { useAuth } from '../../hooks/useAuth';
import OwnerDashboard from './OwnerDashboard';
import MechanicDashboard from './MechanicDashboard';
import AdminDashboard from './AdminDashboard';

const DashboardRouter = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') return <AdminDashboard />;
  if (user?.role === 'mechanic') return <MechanicDashboard />;
  return <OwnerDashboard />;
};

export default DashboardRouter;
