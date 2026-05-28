import React, { useEffect, useMemo, useState } from 'react';
import { useApplicationsStore, useJobsStore, useUserStore } from '../context/store';
import { JobDetailPanel, JobFeed, JobSearchFilters } from '../components/JobComponents';
import { Alert, Badge, Button, Card } from '../components/common/UI';

const JobsPage = () => {
  const profile = useUserStore((state) => state.profile);
  const getProfile = useUserStore((state) => state.getProfile);

  const searchJobs = useJobsStore((state) => state.searchJobs);
  const getSavedJobs = useJobsStore((state) => state.getSavedJobs);
  const getJobDetails = useJobsStore((state) => state.getJobDetails);
  const jobs = useJobsStore((state) => state.jobs);
  const selectedJob = useJobsStore((state) => state.selectedJob);
  const savedJobIds = useJobsStore((state) => state.savedJobIds);
  const loading = useJobsStore((state) => state.loading);
  const saveJob = useJobsStore((state) => state.saveJob);

  const applyForJob = useApplicationsStore((state) => state.applyForJob);
  const autoApplyJobs = useApplicationsStore((state) => state.autoApplyJobs);

  const [queuedJobIds, setQueuedJobIds] = useState([]);
  const [notice, setNotice] = useState(null);

  const preferredFilters = useMemo(
    () => ({
      title: profile?.jobPreferences?.preferredRoles?.[0] || '',
      location: profile?.jobPreferences?.preferredLocations?.[0] || '',
      minSalary: profile?.jobPreferences?.minSalary || '',
      maxSalary: profile?.jobPreferences?.maxSalary || '',
    }),
    [profile?.jobPreferences]
  );

  useEffect(() => {
    if (!profile) {
      getProfile().catch(() => {});
    }
  }, [getProfile, profile]);

  useEffect(() => {
    searchJobs(preferredFilters)
      .then(async (response) => {
        const firstJob = response.jobs?.[0];
        if (firstJob) {
          await getJobDetails(firstJob._id).catch(() => {});
        }
      })
      .catch(() => {});

    getSavedJobs().catch(() => {});
  }, [getJobDetails, getSavedJobs, preferredFilters, searchJobs]);

  const handleSearch = async (filters) => {
    try {
      const response = await searchJobs(filters);
      const firstJob = response.jobs?.[0];
      if (firstJob) {
        await getJobDetails(firstJob._id);
      }
      setQueuedJobIds([]);
      setNotice({ type: 'success', message: `Loaded ${response.jobs?.length || 0} matching jobs.` });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const handleSelectJob = async (job) => {
    try {
      await getJobDetails(job._id);
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const handleApply = async (jobId) => {
    try {
      await applyForJob(jobId);
      setNotice({ type: 'success', message: 'Application submitted successfully.' });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const handleSaveJob = async (jobId) => {
    try {
      const response = await saveJob(jobId);
      setNotice({
        type: 'success',
        message: response.saved ? 'Job saved to your shortlist.' : 'Job removed from your shortlist.',
      });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const handleToggleQueue = (jobId) => {
    setQueuedJobIds((current) =>
      current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId]
    );
  };

  const handleRunAutoApply = async () => {
    if (queuedJobIds.length === 0) {
      setNotice({ type: 'error', message: 'Queue at least one job before starting auto-apply.' });
      return;
    }

    try {
      const response = await autoApplyJobs(queuedJobIds);
      const successCount = response.results?.filter((result) => result.success).length || 0;
      setNotice({
        type: 'success',
        message: `Auto-apply processed ${successCount} job${successCount === 1 ? '' : 's'}.`,
      });
      setQueuedJobIds([]);
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    }
  };

  const preferredRoles = profile?.jobPreferences?.preferredRoles || [];
  const preferredLocations = profile?.jobPreferences?.preferredLocations || [];

  return (
    <div className="space-y-6 animate-float-up">
      <section className="rounded-[32px] border border-white/70 bg-[linear-gradient(135deg,_#ffffff_0%,_#f8fbff_38%,_#dbeafe_100%)] px-6 py-7 shadow-[0_24px_50px_rgba(15,23,42,0.08)] lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge tone="brand">Jobs feed inspired by professional networking workflows</Badge>
            <h1 className="mt-4 text-3xl font-semibold text-slate-900 lg:text-4xl">
              Search, shortlist, and queue applications faster
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-600 lg:text-base">
              Use your profile preferences to surface better opportunities, inspect full recruiter
              details, and send the strongest jobs into your automation queue.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Card className="rounded-[24px] bg-white p-4 text-center">
              <p className="text-2xl font-semibold text-slate-900">{jobs.length}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">Matches</p>
            </Card>
            <Card className="rounded-[24px] bg-white p-4 text-center">
              <p className="text-2xl font-semibold text-slate-900">{savedJobIds.length}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">Saved</p>
            </Card>
            <Card className="rounded-[24px] bg-white p-4 text-center">
              <p className="text-2xl font-semibold text-slate-900">{queuedJobIds.length}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">Queued</p>
            </Card>
          </div>
        </div>
      </section>

      {notice && <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <JobSearchFilters onFilter={handleSearch} loading={loading} initialFilters={preferredFilters} />

          <Card title="Auto-apply queue" subtitle="Only send roles that are genuinely worth your profile.">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {queuedJobIds.length > 0 ? (
                  queuedJobIds.map((jobId) => {
                    const queuedJob = jobs.find((job) => String(job._id) === String(jobId));
                    return (
                      <Badge key={jobId} tone="brand">
                        {queuedJob?.title || `Job ${jobId}`}
                      </Badge>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">
                    Queue jobs from the feed to prepare a focused auto-apply batch.
                  </p>
                )}
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={handleRunAutoApply}
                disabled={loading || queuedJobIds.length === 0}
              >
                Start auto-apply batch
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Live feed" subtitle="Your role and location signals currently shaping this search.">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Roles</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {preferredRoles.length > 0 ? (
                    preferredRoles.map((role) => (
                      <Badge key={role} tone="muted">
                        {role}
                      </Badge>
                    ))
                  ) : (
                    <Badge tone="muted">No preferred role saved yet</Badge>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Locations</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {preferredLocations.length > 0 ? (
                    preferredLocations.map((location) => (
                      <Badge key={location} tone="muted">
                        {location}
                      </Badge>
                    ))
                  ) : (
                    <Badge tone="muted">No preferred location saved yet</Badge>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <JobFeed
            jobs={jobs}
            loading={loading}
            selectedJobId={selectedJob?._id}
            onSelect={handleSelectJob}
            onApply={handleApply}
            onSave={handleSaveJob}
            savedJobIds={savedJobIds}
            queuedJobIds={queuedJobIds}
            onToggleQueue={handleToggleQueue}
            profile={profile}
          />
        </div>

        <JobDetailPanel
          job={selectedJob}
          onApply={handleApply}
          onSave={handleSaveJob}
          isSaved={savedJobIds.includes(selectedJob?._id)}
          isQueued={queuedJobIds.includes(selectedJob?._id)}
          onToggleQueue={handleToggleQueue}
        />
      </div>
    </div>
  );
};

export default JobsPage;
