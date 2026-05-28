import React from 'react';
import {
  FiActivity,
  FiAward,
  FiBookmark,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiTarget,
  FiTrendingUp,
  FiXCircle,
} from 'react-icons/fi';
import { Badge, Button, Card, EmptyState, Spinner } from './common/UI';

const statusToneMap = {
  Pending: 'muted',
  Applied: 'brand',
  Viewed: 'warning',
  Shortlisted: 'success',
  Interview: 'brand',
  Offer: 'success',
  Rejected: 'danger',
  Withdrawn: 'muted',
};

const statusOptions = [
  'Pending',
  'Applied',
  'Viewed',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

const statsConfig = [
  { label: 'Total applications', key: 'totalApplications', icon: FiTarget, tone: 'brand' },
  { label: 'Applied', key: 'applied', icon: FiCheckCircle, tone: 'success' },
  { label: 'Shortlisted', key: 'shortlisted', icon: FiAward, tone: 'warning' },
  { label: 'Rejected', key: 'rejected', icon: FiXCircle, tone: 'danger' },
];

const toneClasses = {
  brand: 'bg-[#0a66c2]/10 text-[#0a66c2]',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700',
};

export const ApplicationCard = ({ application, onStatusChange, onBookmark }) => {
  return (
    <Card className="rounded-[28px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusToneMap[application.status] || 'muted'}>{application.status}</Badge>
            <Badge tone="muted">{application.applicationMethod || 'Manual'}</Badge>
            {application.emailSent && <Badge tone="success">Email sent</Badge>}
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">{application.jobTitle}</h3>
          <p className="mt-1 text-sm text-slate-500">{application.company}</p>
          <p className="mt-3 text-sm text-slate-500">
            Applied on {new Date(application.appliedDate).toLocaleDateString('en-IN')}
          </p>
        </div>

        <Button variant={application.isBookmarked ? 'secondary' : 'outline'} size="sm" onClick={() => onBookmark(application._id)}>
          <FiBookmark className={application.isBookmarked ? 'fill-current' : ''} />
          {application.isBookmarked ? 'Pinned' : 'Pin'}
        </Button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_200px]">
        <div className="space-y-3 text-sm text-slate-600">
          {application.coverLetter && (
            <div className="rounded-[22px] bg-slate-50 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Cover note</p>
              <p className="mt-2 line-clamp-3 leading-6">{application.coverLetter}</p>
            </div>
          )}
          {application.response && (
            <div className="rounded-[22px] bg-sky-50 px-4 py-4 text-sky-700">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-500">Latest response</p>
              <p className="mt-2 font-semibold">{application.response.type}</p>
              <p className="mt-1">{application.response.message}</p>
            </div>
          )}
          {!application.coverLetter && !application.response && (
            <div className="rounded-[22px] bg-slate-50 px-4 py-4 text-slate-500">
              No recruiter response or notes captured yet.
            </div>
          )}
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">Update status</label>
          <select
            value={application.status}
            onChange={(event) => onStatusChange(application._id, event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0a66c2] focus:ring-4 focus:ring-[#0a66c2]/10"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <div className="rounded-[22px] bg-slate-50 px-4 py-4 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <FiMail className="h-4 w-4 text-slate-400" />
              <span>{application.emailSent ? 'Outreach email recorded' : 'No outreach email recorded'}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export const DashboardStats = ({ stats = {} }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statsConfig.map((item) => (
        <Card key={item.key} className="rounded-[28px]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">{stats[item.key] || 0}</p>
            </div>
            <div className={`rounded-2xl p-3 ${toneClasses[item.tone]}`}>
              <item.icon className="h-6 w-6" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export const ApplicationTimeline = ({
  applications = [],
  loading = false,
  onStatusChange,
  onBookmark,
}) => {
  if (loading && applications.length === 0) {
    return (
      <Card className="flex min-h-[280px] items-center justify-center">
        <div className="text-center">
          <Spinner className="mx-auto" />
          <p className="mt-4 text-sm text-slate-500">Loading your application timeline...</p>
        </div>
      </Card>
    );
  }

  if (applications.length === 0) {
    return (
      <EmptyState
        title="No applications to track yet"
        description="Submit or auto-apply to a few roles first, then come back here to monitor recruiter movement."
      />
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <ApplicationCard
          key={application._id}
          application={application}
          onStatusChange={onStatusChange}
          onBookmark={onBookmark}
        />
      ))}
    </div>
  );
};

export const ResponseRateChart = ({ responseRate = '0%' }) => {
  const value = Number.parseInt(responseRate, 10) || 0;
  const circumference = 2 * Math.PI * 48;
  const dashOffset = circumference - (value / 100) * circumference;

  return (
    <Card title="Response rate" subtitle="A quick read on how many applications moved beyond silent delivery.">
      <div className="flex items-center justify-center">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 120 120" className="-rotate-90">
            <circle cx="60" cy="60" r="48" fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#0a66c2"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-3xl font-semibold text-slate-900">{responseRate}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">Response rate</p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export const PipelineSnapshot = ({ applications = [] }) => {
  const counts = applications.reduce((accumulator, application) => {
    accumulator[application.status] = (accumulator[application.status] || 0) + 1;
    return accumulator;
  }, {});

  const items = [
    { label: 'Pending', value: counts.Pending || 0, icon: FiClock },
    { label: 'Viewed', value: counts.Viewed || 0, icon: FiActivity },
    { label: 'Interview', value: counts.Interview || 0, icon: FiTrendingUp },
    { label: 'Offer', value: counts.Offer || 0, icon: FiAward },
  ];

  return (
    <Card title="Pipeline snapshot" subtitle="A focused view of movement inside your current application set.">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-[22px] bg-slate-50 px-4 py-4"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white p-3 text-slate-600 shadow-sm">
                <item.icon className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-slate-800">{item.label}</p>
            </div>
            <p className="text-lg font-semibold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export const AutomationDigest = ({ applications = [] }) => {
  const autoApplied = applications.filter(
    (application) => String(application.applicationMethod || '').toLowerCase() === 'auto'
  ).length;
  const emailed = applications.filter((application) => application.emailSent).length;
  const pinned = applications.filter((application) => application.isBookmarked).length;

  return (
    <Card title="Automation digest" subtitle="How much of your current pipeline came from automation and follow-up activity.">
      <div className="space-y-3">
        <div className="rounded-[22px] bg-slate-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Auto applications</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{autoApplied}</p>
        </div>
        <div className="rounded-[22px] bg-slate-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Emails sent</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{emailed}</p>
        </div>
        <div className="rounded-[22px] bg-slate-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Pinned applications</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{pinned}</p>
        </div>
      </div>
    </Card>
  );
};
