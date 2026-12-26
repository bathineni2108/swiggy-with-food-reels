import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { useAuth } from './context/useAuth.js';
import ReelsFeed from './pages/ReelsFeed.jsx';
import UserLogin from './pages/UserLogin.jsx';
import UserRegister from './pages/UserRegister.jsx';
import PartnerLogin from './pages/PartnerLogin.jsx';
import PartnerRegister from './pages/PartnerRegister.jsx';
import PartnerDashboard from './pages/PartnerDashboard.jsx';

function PartnerRoute({ children }) {
  const { isPartner, isUser, loading } = useAuth();
  if (loading) {
    return null;
  }
  if (!isPartner) {
    return <Navigate to={isUser ? '/' : '/partner/login'} replace />;
  }
  return children;
}

function GuestOnlyRoute({ children, redirectIfUser = '/', redirectIfPartner = '/partner/dashboard' }) {
  const { isUser, isPartner, loading } = useAuth();
  if (loading) {
    return null;
  }
  if (isUser) {
    return <Navigate to={redirectIfUser} replace />;
  }
  if (isPartner) {
    return <Navigate to={redirectIfPartner} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ReelsFeed />} />

      <Route
        path="/user/login"
        element={
          <GuestOnlyRoute>
            <UserLogin />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/user/register"
        element={
          <GuestOnlyRoute>
            <UserRegister />
          </GuestOnlyRoute>
        }
      />

      <Route
        path="/partner/login"
        element={
          <GuestOnlyRoute>
            <PartnerLogin />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/partner/register"
        element={
          <GuestOnlyRoute>
            <PartnerRegister />
          </GuestOnlyRoute>
        }
      />

      <Route
        path="/partner/dashboard"
        element={
          <PartnerRoute>
            <PartnerDashboard />
          </PartnerRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
