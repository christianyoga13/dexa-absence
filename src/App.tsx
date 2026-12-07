import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EmployeeMasterPage } from './pages/EmployeeMasterPage';
import { ForceChangePasswordPage } from './pages/ForceChangePasswordPage';
import { LoginPage } from './pages/LoginPage';
import { MonitoringAttendancePage } from './pages/MonitoringAttendancePage';
import { WfhAttendancePage } from './pages/WfhAttendancePage';
import { EmployeeRole } from './types';

function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: EmployeeRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-ink-muted">
        Memuat sesi...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'HRD_ADMIN' ? '/hrd/monitoring' : '/attendance'}
        replace
      />
    );
  }

  return <>{children}</>;
}

function ChangePasswordRoute() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.mustChangePassword) {
    return (
      <Navigate
        to={user.role === 'HRD_ADMIN' ? '/hrd/monitoring' : '/attendance'}
        replace
      />
    );
  }

  return <ForceChangePasswordPage />;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
  return (
    <Navigate
      to={user.role === 'HRD_ADMIN' ? '/hrd/monitoring' : '/attendance'}
      replace
    />
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/change-password" element={<ChangePasswordRoute />} />
          <Route
            path="/attendance"
            element={
              <RoleRoute allowedRoles={['EMPLOYEE', 'HRD_ADMIN']}>
                <WfhAttendancePage />
              </RoleRoute>
            }
          />
          <Route
            path="/hrd/monitoring"
            element={
              <RoleRoute allowedRoles={['HRD_ADMIN']}>
                <MonitoringAttendancePage />
              </RoleRoute>
            }
          />
          <Route
            path="/hrd/employees"
            element={
              <RoleRoute allowedRoles={['HRD_ADMIN']}>
                <EmployeeMasterPage />
              </RoleRoute>
            }
          />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
