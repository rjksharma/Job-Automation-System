import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import {
  FiBarChart2,
  FiBriefcase,
  FiLogOut,
  FiSearch,
  FiTarget,
  FiUser,
} from 'react-icons/fi';
import { useAuthStore } from './context/store';
import { useUserStore } from './context/store';
import { Badge, Button } from './components/common/UI';
import apiService from './services/apiService.js';
import { getInitials } from './utils/helpers.js';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import JobsPage from './pages/JobsPage';
import DashboardPage from './pages/DashboardPage';

const navigationItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiBarChart2 },
  { to: '/jobs', label: 'Jobs', icon: FiBriefcase },
  { to: '/profile', label: 'Profile', icon: FiUser },
];

const AppShell = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const profile = useUserStore((state) => state.profile);
  const getProfile = useUserStore((state) => state.getProfile);

  useEffect(() => {
    if (user && !profile) {
      getProfile().catch(() => {});
    }
  }, [getProfile, profile, user]);

  const avatarPhotoUrl = apiService.getAssetUrl(profile?.photoUrl || user?.photoUrl);
  const avatarInitials = getInitials(
    profile?.firstName || user?.firstName,
    profile?.lastName || user?.lastName
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(10,102,194,0.08),_transparent_25%),linear-gradient(180deg,_#f4f8fb_0%,_#eef3f8_48%,_#f8fafc_100%)] text-slate-900">
      <header className="sticky top-0 z-50 border-b border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:px-6">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0a66c2] text-white shadow-[0_16px_35px_rgba(10,102,194,0.28)]">
              <FiTarget className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Auto Apply</p>
              <p className="text-lg font-semibold text-slate-900">Job Automation</p>
            </div>
          </Link>

          <div className="hidden min-w-0 flex-1 items-center md:flex">
            <div className="flex w-full max-w-xl items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3">
              <FiSearch className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                readOnly
                value=""
                placeholder="Search roles, companies, and application notes"
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-[#0a66c2] text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
                  ].join(' ')
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          {user && (
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right md:block">
                <p className="text-sm font-semibold text-slate-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              {avatarPhotoUrl ? (
                <img
                  src={avatarPhotoUrl}
                  alt={`${profile?.firstName || user?.firstName || 'User'} avatar`}
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-white/70"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                  {avatarInitials || 'JA'}
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  window.location.href = '/';
                }}
                className="hidden lg:inline-flex"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 lg:hidden">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'rounded-full px-4 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-[#0a66c2] text-white' : 'bg-white text-slate-600',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
};

const ProtectedRoute = ({ component: Component }) => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  if (!token && !loading) {
    return <Navigate to="/login" />;
  }

  if (token && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-[28px] border border-slate-200 bg-white px-10 py-12 text-center shadow-[0_20px_40px_rgba(15,23,42,0.08)]">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#0a66c2]" />
          <p className="text-sm font-medium text-slate-600">Preparing your workspace...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  return (
    <AppShell>
      <Component />
    </AppShell>
  );
};

const App = () => {
  const verifyToken = useAuthStore((state) => state.verifyToken);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (token) {
      verifyToken().catch(() => {});
    }
  }, [token, verifyToken]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProtectedRoute component={ProfilePage} />} />
        <Route path="/jobs" element={<ProtectedRoute component={JobsPage} />} />
        <Route path="/dashboard" element={<ProtectedRoute component={DashboardPage} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
