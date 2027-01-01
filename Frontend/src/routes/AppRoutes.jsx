import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from '../components/ProtectedRoute';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardRouter from '../pages/dashboards/DashboardRouter';
import VehiclesPage from '../pages/vehicles/VehiclesPage';
import BookingsPage from '../pages/bookings/BookingsPage';
import RepairsPage from '../pages/repairs/RepairsPage';
import ServiceHistoryPage from '../pages/history/ServiceHistoryPage';
import PaymentsPage from '../pages/payments/PaymentsPage';
import RemindersPage from '../pages/reminders/RemindersPage';
import UsersManagementPage from '../pages/admin/UsersManagementPage';
import ServiceCatalogPage from '../pages/admin/ServiceCatalogPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route
          path="/vehicles"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <VehiclesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/repairs" element={<RepairsPage />} />
        <Route path="/history" element={<ServiceHistoryPage />} />
        <Route
          path="/payments"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <PaymentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <RemindersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UsersManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ServiceCatalogPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
