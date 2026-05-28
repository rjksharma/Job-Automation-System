import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiLayers } from 'react-icons/fi';
import { useAuthStore } from '../context/store';
import { Alert, Badge, Button, Card, Input } from '../components/common/UI';

const RegisterPage = () => {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
  });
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

    if (!formData.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) nextErrors.email = 'Email is required';
    if (!formData.phone.trim()) nextErrors.phone = 'Phone is required';
    if (!formData.password) nextErrors.password = 'Password is required';
    if (formData.password && formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await register(formData);
      navigate('/dashboard');
    } catch {
      return;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(10,102,194,0.12),_transparent_26%),linear-gradient(180deg,_#f8fbff_0%,_#eef3f8_50%,_#f8fafc_100%)] px-4 py-8 lg:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-8 lg:grid-cols-[430px_minmax(0,1fr)] lg:items-center">
        <Card className="rounded-[32px] p-8">
          <Badge tone="brand">
            <FiLayers className="mr-2 h-3.5 w-3.5" />
            Create your workspace
          </Badge>
          <h1 className="mt-5 text-3xl font-semibold text-slate-900">Set up your application system</h1>
          <p className="mt-2 text-sm text-slate-500">
            Start with an account, then build the profile that powers search, tracking, and automation.
          </p>

          {error && <Alert type="error" message={error} className="mt-5" />}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="First name"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                error={errors.firstName}
                placeholder="Raj"
                required
              />
              <Input
                label="Last name"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                error={errors.lastName}
                placeholder="Kumar"
                required
              />
            </div>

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
              label="Phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="+91 98765 43210"
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="Create a password"
              required
            />

            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
              <FiArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#0a66c2]">
              Sign in
            </Link>
          </p>
        </Card>

        <div className="rounded-[36px] bg-[linear-gradient(135deg,_#ffffff_0%,_#eff6ff_100%)] px-8 py-10 shadow-[0_28px_60px_rgba(15,23,42,0.08)]">
          <h2 className="text-4xl font-semibold text-slate-900">What you unlock after signup</h2>
          <div className="mt-8 space-y-4">
            {[
              'A profile workspace for your photo, CVs, experience, and technologies.',
              'A structured jobs feed with save, apply, and auto-apply queue actions.',
              'A dashboard that tracks recruiter status changes and response movement.',
            ].map((item) => (
              <div key={item} className="flex items-start gap-4 rounded-[24px] border border-slate-200 bg-white p-5">
                <div className="mt-1 rounded-full bg-emerald-100 p-2 text-emerald-700">
                  <FiCheckCircle className="h-4 w-4" />
                </div>
                <p className="text-sm leading-7 text-slate-600">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
