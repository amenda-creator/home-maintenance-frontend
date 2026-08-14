import { Route, Routes, Navigate } from 'react-router-dom';
import Layout from '../Components/Layout/Layout';
import NotFound from '../Components/Shared/NotFound';
import RequireAuth from './RequireAuth';
import LoginPage from '../views/auth/LoginPage';
import RegisterPage from '../views/auth/RegisterPage';
import PasswordResetPage from '../views/auth/PasswordResetPage';
import DashboardPage from '../views/DashboardPage';
import HouseholdsPage from '../views/HouseholdsPage';
import RoomsPage from '../views/RoomsPage';
import AssetsPage from '../views/AssetsPage';
import TasksPage from '../views/TasksPage';
import RecordsPage from '../views/RecordsPage';
import AnalyticsPage from '../views/AnalyticsPage';
import NotificationsPage from '../views/NotificationsPage';
import SearchPage from '../views/SearchPage';
import AuditPage from '../views/AuditPage';
import SettingsPage from '../views/SettingsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/password-reset" element={<PasswordResetPage />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="households" element={<HouseholdsPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="assets" element={<AssetsPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="records" element={<RecordsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="audit" element={<AuditPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
