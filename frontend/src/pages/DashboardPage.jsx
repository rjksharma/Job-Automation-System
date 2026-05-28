import React, { useEffect, useMemo, useState } from 'react';
import { useApplicationsStore } from '../context/store';
import {
  ApplicationTimeline,
  AutomationDigest,
  DashboardStats,
  PipelineSnapshot,
  ResponseRateChart,
} from '../components/DashboardComponents';
import { Alert, Badge, Button, Card } from '../components/common/UI';

const filters = ['', 'Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer', 'Rejected'];

const DashboardPage = () => {
  const getApplications = useApplicationsStore((state) => state.getApplications);
  const getStats = useApplicationsStore((state) => state.getStats);
  const updateStatus = useApplicationsStore((state) => state.updateStatus);
  const bookmarkApplication = useApplicationsStore((state) => state.bookmarkApplication);
  const applications = useApplicationsStore((state) => state.applications);
  const stats = useApplicationsStore((state) => state.stats);
  const loading = useApplicationsStore((state) => state.loading);

  const [statusFilter, setStatusFilter] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    getApplications({ status: statusFilter }).catch(() => {});
    getStats().catch(() => {});
  }, [getApplications, getStats, statusFilter]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await updateStatus(applicationId, newStatus);
      setNotice({ type: 'success', message: `Application marked as ${newStatus}.` });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const handleBookmark = async (applicationId) => {
    try {
      await bookmarkApplication(applicationId);
      setNotice({ type: 'success', message: 'Application pin updated.' });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const pinnedCount = useMemo(
    () => applications.filter((application) => application.isBookmarked).length,
    [applications]
  );

  return (
    <div className="space-y-6 animate-float-up">
      <section className="rounded-[32px] border border-white/70 bg-[linear-gradient(135deg,_#0f172a_0%,_#0a66c2_100%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(15,23,42,0.18)] lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge className="bg-white/14 text-dark" tone="default">
              Track every application touchpoint
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold lg:text-4xl">Applications dashboard</h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-100/85 lg:text-base">
              Review your pipeline, update recruiter responses, and keep the manual and
              automated application flow visible in one place.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Card className="rounded-[24px] border-white/10 bg-white/10 p-4 text-center text-white">
              <p className="text-2xl font-semibold">{stats.totalApplications || 0}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/72">Tracked</p>
            </Card>
            <Card className="rounded-[24px] border-white/10 bg-white/10 p-4 text-center text-white">
              <p className="text-2xl font-semibold">{stats.responseRate || '0%'}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/72">Responses</p>
            </Card>
            <Card className="rounded-[24px] border-white/10 bg-white/10 p-4 text-center text-white">
              <p className="text-2xl font-semibold">{pinnedCount}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/72">Pinned</p>
            </Card>
          </div>
        </div>
      </section>

      {notice && <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <DashboardStats stats={stats} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card title="Status filters" subtitle="Focus the pipeline on a specific recruiter stage.">
            <div className="flex flex-wrap gap-2">
              {filters.map((status) => (
                <Button
                  key={status || 'all'}
                  variant={statusFilter === status ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                >
                  {status || 'All'}
                </Button>
              ))}
            </div>
          </Card>

          <ApplicationTimeline
            applications={applications}
            loading={loading}
            onStatusChange={handleStatusChange}
            onBookmark={handleBookmark}
          />
        </div>

        <div className="space-y-6">
          <ResponseRateChart responseRate={stats.responseRate} />
          <PipelineSnapshot applications={applications} />
          <AutomationDigest applications={applications} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
