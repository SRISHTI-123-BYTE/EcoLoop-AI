import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { type ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';

import { type UserRole } from '@/types';

import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ProfilePage from '@/pages/ProfilePage';
import ProviderDashboard from '@/pages/ProviderDashboard';
import ResourceListingPage from '@/pages/ResourceListingPage';
import ReceiverDashboard from '@/pages/ReceiverDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import ResourceDetailPage from '@/pages/ResourceDetailPage';
import ResourceAnalysisPage from '@/pages/ResourceAnalysisPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    const redirect =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'provider'
          ? '/provider/dashboard'
          : '/receiver/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <>{children}</>;
}

function RedirectIfAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    const redirect =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'provider'
          ? '/provider/dashboard'
          : '/receiver/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/login"
            element={
              <RedirectIfAuth>
                <LoginPage />
              </RedirectIfAuth>
            }
          />
          <Route
            path="/register"
            element={
              <RedirectIfAuth>
                <RegisterPage />
              </RedirectIfAuth>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />

          <Route
            path="/provider/dashboard"
            element={
              <RequireAuth>
                <RequireRole role="provider">
                  <ProviderDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/provider/resources/new"
            element={
              <RequireAuth>
                <RequireRole role="provider">
                  <ResourceListingPage />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/provider/resources/:resourceId/edit"
            element={
              <RequireAuth>
                <RequireRole role="provider">
                  <ResourceListingPage />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/provider/resources/:resourceId/analyze"
            element={
              <RequireAuth>
                <RequireRole role="provider">
                  <ResourceAnalysisPage />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/receiver/dashboard"
            element={
              <RequireAuth>
                <RequireRole role="receiver">
                  <ReceiverDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/receiver/resources/:resourceId"
            element={<RequireAuth><RequireRole role="receiver"><ResourceDetailPage /></RequireRole></RequireAuth>}
          />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAuth>
                <RequireRole role="admin">
                  <AdminDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

