import React, { useEffect, useState } from 'react';
import {
  FiBookmark,
  FiBriefcase,
  FiCheckCircle,
  FiDollarSign,
  FiExternalLink,
  FiGlobe,
  FiMail,
  FiMapPin,
  FiSend,
  FiStar,
  FiTrendingUp,
} from 'react-icons/fi';
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from './common/UI';
import {
  formatCurrency,
  formatExperienceRange,
  formatLocation,
  formatRelativeDate,
} from '../utils/helpers.js';

const getSourceTone = (source) => {
  const normalizedSource = String(source || '').toLowerCase();

  if (normalizedSource.includes('linkedin')) return 'brand';
  if (normalizedSource.includes('naukri')) return 'warning';
  if (normalizedSource.includes('official') || normalizedSource.includes('career')) return 'success';

  return 'muted';
};

const formatSalaryRange = (salary) => {
  if (!salary || (salary.min === null && salary.max === null)) {
    return 'Salary not disclosed';
  }

  if (salary.min !== null && salary.max !== null) {
    return `${formatCurrency(salary.min, salary.currency)} - ${formatCurrency(salary.max, salary.currency)}`;
  }

  if (salary.min !== null) {
    return `${formatCurrency(salary.min, salary.currency)}+`;
  }

  return formatCurrency(salary.max, salary.currency);
};

const listOrFallback = (items, fallback) => {
  if (!items || items.length === 0) {
    return [fallback];
  }

  return items;
};

const hasAppliedTracking = (job) =>
  ['Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer', 'Rejected'].includes(
    job?.tracking?.applicationStatus || job?.tracking?.status
  );

export const JobSearchFilters = ({ onFilter, loading = false, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    title: initialFilters.title || '',
    company: initialFilters.company || '',
    location: initialFilters.location || '',
    jobType: initialFilters.jobType || '',
    skills: initialFilters.skills || '',
    minSalary: initialFilters.minSalary || '',
    maxSalary: initialFilters.maxSalary || '',
  });

  useEffect(() => {
    setFilters({
      title: initialFilters.title || '',
      company: initialFilters.company || '',
      location: initialFilters.location || '',
      jobType: initialFilters.jobType || '',
      skills: initialFilters.skills || '',
      minSalary: initialFilters.minSalary || '',
      maxSalary: initialFilters.maxSalary || '',
    });
  }, [initialFilters]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onFilter(filters);
  };

  return (
    <Card title="Search filters" subtitle="Tune the feed using the same signals recruiters care about.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Role or title"
          name="title"
          value={filters.title}
          onChange={handleChange}
          placeholder="Frontend Engineer"
        />
        <Input
          label="Company"
          name="company"
          value={filters.company}
          onChange={handleChange}
          placeholder="Google, Razorpay, CRED"
        />
        <Input
          label="Location"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Bengaluru, Remote"
        />
        <Select
          label="Job type"
          name="jobType"
          value={filters.jobType}
          onChange={handleChange}
          placeholder="All types"
          options={['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']}
        />
        <Input
          label="Skill keywords"
          name="skills"
          value={filters.skills}
          onChange={handleChange}
          placeholder="React, TypeScript, Node.js"
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Input
            label="Min salary"
            type="number"
            name="minSalary"
            value={filters.minSalary}
            onChange={handleChange}
            placeholder="800000"
          />
          <Input
            label="Max salary"
            type="number"
            name="maxSalary"
            value={filters.maxSalary}
            onChange={handleChange}
            placeholder="1800000"
          />
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={loading}>
          {loading ? 'Refreshing jobs...' : 'Search jobs'}
        </Button>
      </form>
    </Card>
  );
};

export const JobCard = ({
  job,
  isSelected,
  onSelect,
  onApply,
  isSaved = false,
  onSave,
  isQueued = false,
  onToggleQueue,
  matchScore = null,
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(job)}
      className={[
        'w-full rounded-[28px] border bg-white/90 p-5 text-left shadow-[0_18px_45px_rgba(15,23,42,0.06)] transition',
        isSelected
          ? 'border-[#0a66c2] shadow-[0_24px_55px_rgba(10,102,194,0.18)]'
          : 'border-white/70 hover:border-slate-200 hover:shadow-[0_20px_45px_rgba(15,23,42,0.08)]',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getSourceTone(job.source)}>{job.source || 'Job board'}</Badge>
            {job.workMode && <Badge tone="muted">{job.workMode}</Badge>}
            {matchScore !== null && <Badge tone="brand">{matchScore}% match</Badge>}
            {job.tracking?.status && job.tracking.status !== 'Discovered' && (
              <Badge tone={job.tracking.status === 'Queued' ? 'brand' : 'success'}>
                {job.tracking.status}
              </Badge>
            )}
          </div>
          <h3 className="mt-3 text-lg font-semibold text-slate-900">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{job.company}</p>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSave(job._id);
          }}
          className={[
            'rounded-full p-2 transition',
            isSaved ? 'bg-rose-50 text-rose-500' : 'bg-slate-100 text-slate-400 hover:text-slate-700',
          ].join(' ')}
        >
          <FiBookmark className={isSaved ? 'fill-current' : ''} />
        </button>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <FiMapPin className="h-4 w-4 text-slate-400" />
          <span>{formatLocation(job.location)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiBriefcase className="h-4 w-4 text-slate-400" />
          <span>{job.jobType || 'Job type not listed'}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiDollarSign className="h-4 w-4 text-slate-400" />
          <span>{formatSalaryRange(job.salary)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiTrendingUp className="h-4 w-4 text-slate-400" />
          <span>{job.level || 'Level not specified'}</span>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{job.description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {(job.skills || []).slice(0, 4).map((skill) => (
          <Badge key={skill} tone="muted">
            {skill}
          </Badge>
        ))}
        {!job.skills?.length && <Badge tone="muted">Skills not listed</Badge>}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="sm"
          disabled={hasAppliedTracking(job)}
          onClick={(event) => {
            event.stopPropagation();
            onApply(job._id);
          }}
        >
          <FiSend className="h-4 w-4" />
          {hasAppliedTracking(job) ? 'Applied' : 'Apply now'}
        </Button>
        <Button
          variant={isQueued ? 'secondary' : 'outline'}
          size="sm"
          disabled={hasAppliedTracking(job)}
          onClick={(event) => {
            event.stopPropagation();
            onToggleQueue(job._id);
          }}
        >
          {hasAppliedTracking(job) ? 'Tracked in pipeline' : isQueued ? 'Queued' : 'Queue auto-apply'}
        </Button>
      </div>
    </button>
  );
};

export const JobFeed = ({
  jobs = [],
  loading = false,
  selectedJobId,
  onSelect,
  onApply,
  onSave,
  savedJobIds = [],
  queuedJobIds = [],
  onToggleQueue,
  profile = null,
}) => {
  if (loading && jobs.length === 0) {
    return (
      <Card className="flex min-h-[360px] items-center justify-center">
        <div className="text-center">
          <Spinner className="mx-auto" />
          <p className="mt-4 text-sm text-slate-500">Loading matching jobs...</p>
        </div>
      </Card>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        title="No live matches yet"
        description="Try widening your role or location filters, then refresh the live Naukri feed again."
      />
    );
  }

  const preferredRoles = profile?.jobPreferences?.preferredRoles || [];
  const preferredSkills = (profile?.skills || []).map((skill) => skill.skillName.toLowerCase());

  const computeMatchScore = (job) => {
    if (job.tracking?.matchScore !== null && job.tracking?.matchScore !== undefined) {
      return job.tracking.matchScore;
    }

    let score = 45;
    if (preferredRoles.some((role) => job.title?.toLowerCase().includes(role.toLowerCase()))) score += 20;
    if ((job.skills || []).some((skill) => preferredSkills.includes(skill.toLowerCase()))) score += 20;
    if (job.workMode?.toLowerCase().includes('remote')) score += 5;
    if (job.salary?.max) score += 10;
    return Math.min(score, 98);
  };

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard
          key={job._id}
          job={job}
          isSelected={String(selectedJobId) === String(job._id)}
          onSelect={onSelect}
          onApply={onApply}
          isSaved={savedJobIds.includes(job._id)}
          onSave={onSave}
          isQueued={queuedJobIds.includes(job._id)}
          onToggleQueue={onToggleQueue}
          matchScore={computeMatchScore(job)}
        />
      ))}
    </div>
  );
};

export const JobDetailPanel = ({ job, onApply, onSave, isSaved, isQueued, onToggleQueue }) => {
  if (!job) {
    return (
      <EmptyState
        title="Select a job"
        description="Choose a role from the feed to inspect salary, contacts, work mode, and description details."
      />
    );
  }

  return (
    <Card className="sticky top-28">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={getSourceTone(job.source)}>{job.source || 'Job board'}</Badge>
        {job.workMode && <Badge tone="muted">{job.workMode}</Badge>}
        {job.level && <Badge tone="muted">{job.level}</Badge>}
        {job.tracking?.status && job.tracking.status !== 'Discovered' && (
          <Badge tone={job.tracking.status === 'Queued' ? 'brand' : 'success'}>
            {job.tracking.status}
          </Badge>
        )}
      </div>

      <div className="mt-4">
        <h2 className="text-2xl font-semibold text-slate-900">{job.title}</h2>
        <p className="mt-1 text-sm text-slate-500">{job.company}</p>
      </div>

      <div className="mt-5 grid gap-3 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <FiMapPin className="h-4 w-4 text-slate-400" />
          <span>{formatLocation(job.location)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiBriefcase className="h-4 w-4 text-slate-400" />
          <span>{job.jobType || 'Job type not listed'}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiDollarSign className="h-4 w-4 text-slate-400" />
          <span>{formatSalaryRange(job.salary)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiTrendingUp className="h-4 w-4 text-slate-400" />
          <span>{formatExperienceRange(job.experienceRequired)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiStar className="h-4 w-4 text-slate-400" />
          <span>Posted {formatRelativeDate(job.postedDate || job.createdAt)}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => onApply(job._id)} disabled={hasAppliedTracking(job)}>
          <FiSend className="h-4 w-4" />
          {hasAppliedTracking(job) ? 'Already applied' : 'Apply manually'}
        </Button>
        <Button
          variant={isQueued ? 'secondary' : 'outline'}
          onClick={() => onToggleQueue(job._id)}
          disabled={hasAppliedTracking(job)}
        >
          {hasAppliedTracking(job)
            ? 'Tracked in application pipeline'
            : isQueued
              ? 'In auto-apply queue'
              : 'Queue auto-apply'}
        </Button>
        <Button variant={isSaved ? 'subtle' : 'outline'} onClick={() => onSave(job._id)}>
          <FiBookmark className={isSaved ? 'fill-current' : ''} />
          {isSaved ? 'Saved job' : 'Save job'}
        </Button>
      </div>

      <section className="mt-7">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Job description</h3>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{job.description}</p>
      </section>

      <section className="mt-7">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Responsibilities</h3>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
          {listOrFallback(job.responsibilities, 'Responsibilities were not listed separately.').map(
            (item, index) => (
              <li key={`${item}-${index}`} className="rounded-2xl bg-slate-50 px-4 py-3">
                {item}
              </li>
            )
          )}
        </ul>
      </section>

      <section className="mt-7">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Qualifications</h3>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
          {listOrFallback(job.qualifications, 'Qualifications were not listed separately.').map(
            (item, index) => (
              <li key={`${item}-${index}`} className="rounded-2xl bg-slate-50 px-4 py-3">
                {item}
              </li>
            )
          )}
        </ul>
      </section>

      <section className="mt-7">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Skills</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {(job.skills || []).length > 0 ? (
            job.skills.map((skill) => (
              <Badge key={skill} tone="muted">
                {skill}
              </Badge>
            ))
          ) : (
            <Badge tone="muted">Skills not listed</Badge>
          )}
        </div>
      </section>

      <section className="mt-7">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Contact and source</h3>
        <div className="mt-3 space-y-3 text-sm text-slate-600">
          {job.companyWebsite && (
            <a
              href={job.companyWebsite}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 hover:bg-slate-100"
            >
              <FiGlobe className="h-4 w-4 text-slate-400" />
              <span>{job.companyWebsite}</span>
              <FiExternalLink className="ml-auto h-4 w-4 text-slate-400" />
            </a>
          )}
          {job.sourceUrl && (
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 hover:bg-slate-100"
            >
              <FiExternalLink className="h-4 w-4 text-slate-400" />
              <span>Open original job listing</span>
            </a>
          )}
          {(job.hrEmail || job.officialEmail) && (
            <div className="rounded-2xl bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-2">
                <FiMail className="h-4 w-4 text-slate-400" />
                <span className="font-semibold text-slate-800">Recruiter contacts</span>
              </div>
              <div className="mt-3 space-y-1">
                {job.hrEmail && <p>HR: {job.hrEmail}</p>}
                {job.officialEmail && <p>Official: {job.officialEmail}</p>}
              </div>
            </div>
          )}
          {!job.companyWebsite && !job.sourceUrl && !job.hrEmail && !job.officialEmail && (
            <p className="text-sm text-slate-500">This listing does not expose direct recruiter contacts yet.</p>
          )}
        </div>
      </section>
    </Card>
  );
};
