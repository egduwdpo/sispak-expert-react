import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, ProtectedRoute } from './hooks/useAuth';

// Pages
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import DashboardPakar from './components/pages/DashboardPakar';
import DashboardUser from './components/pages/DashboardUser';
import SystemDetailPage from './components/pages/SystemDetailPage';
import ConsultationPage from './components/pages/ConsultationPage';
import CreateSystemPage from './components/pages/CreateSystemPage';
import EditSystemPage from './components/pages/EditSystemPage';
import HistoryPage from './components/pages/HistoryPage';

// Loading component
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Home redirect component
const HomeRedirect = () => {
  const { isAuthenticated, isPakar, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role
  return <Navigate to="/dashboard" replace />;
};

// Dashboard redirect based on role
const DashboardRedirect = () => {
  const { isPakar, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return isPakar ? <DashboardPakar /> : <DashboardUser />;
};

// Public route wrapper (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Home - redirect to dashboard or login */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />

      {/* Pakar routes */}
      <Route
        path="/systems"
        element={
          <ProtectedRoute requiredRole="pakar">
            <DashboardPakar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/systems/create"
        element={
          <ProtectedRoute requiredRole="pakar">
            <CreateSystemPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/systems/:id/edit"
        element={
          <ProtectedRoute requiredRole="pakar">
            <SystemDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/systems/:id"
        element={
          <ProtectedRoute requiredRole="pakar">
            <EditSystemPage />
          </ProtectedRoute>
        }
      />

      {/* User routes */}
      <Route
        path="/consultation"
        element={
          <ProtectedRoute requiredRole="user">
            <DashboardUser />
          </ProtectedRoute>
        }
      />
      <Route
        path="/consultation/:id"
        element={
          <ProtectedRoute requiredRole="user">
            <ConsultationPage />
          </ProtectedRoute>
        }
      />
       <Route
        path="/history"
        element={
          <ProtectedRoute requiredRole="user">
            <HistoryPage />
          </ProtectedRoute>
        }
      />
      {/* Help route (accessible by both roles) */}
      <Route
        path="/help"
        element={
          <ProtectedRoute>
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Help Center</h1>
                <p className="text-gray-600">This page will be implemented next</p>
              </div>
            </div>
          </ProtectedRoute>
        }
      />

      {/* 404 Not Found */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
              <p className="text-xl text-gray-600 mb-4">Halaman Tidak Ditemukan</p>
              <p className="text-gray-500 mb-6">Halaman yang Anda cari tidak tersedia.</p>
              <a
                href="/dashboard"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Kembali ke Dashboard
              </a>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;