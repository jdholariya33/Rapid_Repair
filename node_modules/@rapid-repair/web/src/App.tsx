import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TermsPage from './pages/TermsPage';
import UserDashboard from './pages/user/UserDashboard';
import NewJobPage from './pages/user/NewJobPage';
import SelfHelpPage from './pages/user/SelfHelpPage';
import WorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerEarningsPage from './pages/worker/WorkerEarningsPage';

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={isAuthenticated
        ? <Navigate to={user?.role === 'WORKER' ? '/worker' : '/dashboard'} replace />
        : <LandingPage />}
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {/* User */}
      <Route path="/dashboard" element={
        <ProtectedRoute role="USER"><UserDashboard /></ProtectedRoute>
      } />
      <Route path="/new-job" element={
        <ProtectedRoute role="USER"><NewJobPage /></ProtectedRoute>
      } />
      <Route path="/self-help" element={
        <ProtectedRoute role="USER"><SelfHelpPage /></ProtectedRoute>
      } />

      {/* Worker */}
      <Route path="/worker" element={
        <ProtectedRoute role="WORKER"><WorkerDashboard /></ProtectedRoute>
      } />
      <Route path="/worker/earnings" element={
        <ProtectedRoute role="WORKER"><WorkerEarningsPage /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
