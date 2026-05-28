import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiBarChart2,
  FiBriefcase,
  FiMail,
  FiSearch,
  FiShield,
  FiTarget,
} from 'react-icons/fi';
import { Badge, Button, Card } from '../components/common/UI';

const features = [
  {
    icon: FiTarget,
    title: 'Profile-first automation',
    description: 'Store your CVs, technologies, experience, and preferred roles in one profile workspace.',
  },
  {
    icon: FiSearch,
    title: 'Targeted job discovery',
    description: 'Find matching jobs using role, salary, work mode, and location filters instead of random searching.',
  },
  {
    icon: FiMail,
    title: 'Application + outreach flow',
    description: 'Queue roles for auto-apply and use recruiter contact details for consistent follow-up.',
  },
  {
    icon: FiBarChart2,
    title: 'Dashboard tracking',
    description: 'Monitor applied, viewed, shortlisted, and rejected jobs from one clean pipeline.',
  },
];

const metrics = [
  { value: '1', label: 'Profile workspace' },
  { value: '3', label: 'Core application stages' },
  { value: '24/7', label: 'Automation-ready flow' },
];

const HomePage = () => {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(10,102,194,0.12),_transparent_28%),linear-gradient(180deg,_#f8fbff_0%,_#eef3f8_46%,_#f8fafc_100%)] text-slate-900">
      <header className="border-b border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0a66c2] text-white shadow-[0_16px_35px_rgba(10,102,194,0.28)]">
              <FiBriefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Auto Apply</p>
              <p className="text-lg font-semibold">Job Automation</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="outline" size="sm">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Start free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-14">
        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
          <div>
            <Badge tone="brand">LinkedIn-inspired job automation workspace</Badge>
            <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-tight text-slate-900 lg:text-6xl">
              Build a smarter system for finding jobs and tracking every application.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 lg:text-lg">
              This platform helps you maintain an application-ready profile, discover matching
              jobs, send roles into an automation queue, and keep the whole process visible on a
              professional dashboard.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Build my workspace
                  <FiArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Sign in
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {metrics.map((metric) => (
                <Card key={metric.label} className="rounded-[24px]">
                  <p className="text-3xl font-semibold text-slate-900">{metric.value}</p>
                  <p className="mt-2 text-sm text-slate-500">{metric.label}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <Card className="overflow-hidden p-0">
              <div className="bg-[linear-gradient(135deg,_#0f172a_0%,_#0a66c2_100%)] px-6 py-5 text-white">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Application overview</p>
                <h2 className="mt-3 text-2xl font-semibold">Daily operating panel</h2>
              </div>
              <div className="space-y-4 px-6 py-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-[22px] bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Matches</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">46</p>
                  </div>
                  <div className="rounded-[22px] bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Queued</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">12</p>
                  </div>
                </div>
                <div className="rounded-[24px] border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">React Frontend Engineer</p>
                      <p className="text-sm text-slate-500">Remote, Bengaluru, Hybrid</p>
                    </div>
                    <Badge tone="brand">92% match</Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge tone="muted">React</Badge>
                    <Badge tone="muted">TypeScript</Badge>
                    <Badge tone="muted">Remote</Badge>
                  </div>
                </div>
                <div className="rounded-[24px] border border-slate-200 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Pipeline</p>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-[20px] bg-slate-50 p-3 text-center">
                      <p className="text-xl font-semibold text-slate-900">18</p>
                      <p className="mt-1 text-xs text-slate-500">Applied</p>
                    </div>
                    <div className="rounded-[20px] bg-slate-50 p-3 text-center">
                      <p className="text-xl font-semibold text-slate-900">6</p>
                      <p className="mt-1 text-xs text-slate-500">Viewed</p>
                    </div>
                    <div className="rounded-[20px] bg-slate-50 p-3 text-center">
                      <p className="text-xl font-semibold text-slate-900">3</p>
                      <p className="mt-1 text-xs text-slate-500">Interview</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="mt-16">
          <div className="max-w-2xl">
            <Badge tone="muted">What the app handles</Badge>
            <h2 className="mt-4 text-3xl font-semibold text-slate-900 lg:text-4xl">
              Built around the exact job-automation flow you described
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="rounded-[28px]">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a66c2]/10 text-[#0a66c2]">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <Card className="rounded-[32px] bg-[linear-gradient(135deg,_#ffffff_0%,_#eff6ff_100%)]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <Badge tone="success">
                  <FiShield className="mr-2 h-3.5 w-3.5" />
                  Built for focused, trackable applications
                </Badge>
                <h2 className="mt-4 text-3xl font-semibold text-slate-900">
                  Start with the UI now, then plug deeper scraping and email workflows into the same shell.
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  The current product structure is ready for job search, preference capture, manual
                  applications, auto-apply queueing, and dashboard tracking. You can expand it next
                  with stronger scraping and email integrations.
                </p>
              </div>
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Create account
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
