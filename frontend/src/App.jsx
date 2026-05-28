import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './context/store';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import JobsPage from './pages/JobsPage';
import DashboardPage from './pages/DashboardPage';

// Layout Component
const Layout = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <a href="/dashboard" className="text-2xl font-bold text-blue-600">
            Job Automation
          </a>
          {user && (
            <div className="flex items-center gap-6">
              <a href="/jobs" className="text-gray-600 hover:text-blue-600">Jobs</a>
              <a href="/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</a>
              <a href="/profile" className="text-gray-600 hover:text-blue-600">Profile</a>
              <button
                onClick={() => {
                  logout();
                  window.location.href = '/';
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2024 Job Automation System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

/**
 * Protected Route Component
 */
const ProtectedRoute = ({ component: Component }) => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  if (!token && !loading) {
    return <Navigate to="/login" />;
  }

  if (token && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  return <Layout><Component /></Layout>;
};

/**
 * App Component
 */
const App = () => {
  const verifyToken = useAuthStore((state) => state.verifyToken);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (token) {
      verifyToken().catch(() => {
        // Token invalid, user will be redirected on next route
      });
    }
  }, [token, verifyToken]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route path="/profile" element={<ProtectedRoute component={ProfilePage} />} />
        <Route path="/jobs" element={<ProtectedRoute component={JobsPage} />} />
        <Route path="/dashboard" element={<ProtectedRoute component={DashboardPage} />} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
