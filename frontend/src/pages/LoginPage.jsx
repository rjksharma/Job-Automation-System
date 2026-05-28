import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiShield, FiTarget } from 'react-icons/fi';
import { useAuthStore } from '../context/store';
import { Alert, Badge, Button, Card, Input } from '../components/common/UI';

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!formData.email.trim()) nextErrors.email = 'Email is required';
    if (!formData.password) nextErrors.password = 'Password is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch {
      return;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(10,102,194,0.12),_transparent_26%),linear-gradient(180deg,_#f8fbff_0%,_#eef3f8_50%,_#f8fafc_100%)] px-4 py-8 lg:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-center">
        <div className="rounded-[36px] bg-[linear-gradient(135deg,_#0f172a_0%,_#0a66c2_100%)] px-8 py-10 text-white shadow-[0_28px_60px_rgba(15,23,42,0.2)]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12 text-white">
            <FiTarget className="h-6 w-6" />
          </div>
          <h1 className="mt-8 text-4xl font-semibold">Return to your job automation command center.</h1>
          <p className="mt-4 max-w-xl text-base leading-8 text-slate-100/85">
            Continue searching roles, managing recruiter outreach, and tracking every application from one workspace.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-white/12 bg-white/10 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Structured profile</p>
              <p className="mt-3 text-sm text-white/85">CVs, locations, preferred roles, and technologies all stay aligned.</p>
            </div>
            <div className="rounded-[24px] border border-white/12 bg-white/10 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Trackable pipeline</p>
              <p className="mt-3 text-sm text-white/85">See what has been applied, viewed, shortlisted, or queued for follow-up.</p>
            </div>
          </div>
        </div>

        <Card className="rounded-[32px] p-8">
          <Badge tone="brand">
            <FiShield className="mr-2 h-3.5 w-3.5" />
            Secure sign in
          </Badge>
          <h2 className="mt-5 text-3xl font-semibold text-slate-900">Sign in</h2>
          <p className="mt-2 text-sm text-slate-500">
            Access your saved jobs, queue, and dashboard.
          </p>

          {error && <Alert type="error" message={error} className="mt-5" />}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="Enter your password"
              required
            />
            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
              <FiArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500">
            Need an account?{' '}
            <Link to="/register" className="font-semibold text-[#0a66c2]">
              Register now
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
