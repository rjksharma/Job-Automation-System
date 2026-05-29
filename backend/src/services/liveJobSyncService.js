import { load } from 'cheerio';
import { getLiveJobSources } from '../config/liveJobSources.js';
import {
  countActiveJobs,
  deactivateJobsBySource,
  deactivateJobsBySourcePrefix,
  deleteInactiveJobs,
  deleteJobsNotInSources,
  upsertExternalJob,
} from '../repositories/jobRepository.js';

const syncState = {
  inFlight: null,
  lastSyncAt: 0,
};

const LIVE_SYNC_INTERVAL_MS = 15 * 60 * 1000;

const fetchJson = async (url) => {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Job-Automation-System/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed for ${url} with status ${response.status}`);
  }

  return response.json();
};

const stripHtml = (html = '') => {
  if (!html) {
    return '';
  }

  const $ = load(html);
  return $.text().replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
};

const parseLocationString = (rawLocation = '') => {
  if (!rawLocation) {
    return {
      locationCity: null,
      locationState: null,
      locationCountry: null,
    };
  }

  const parts = rawLocation
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    return {
      locationCity: parts[0],
      locationState: null,
      locationCountry: null,
    };
  }

  if (parts.length === 2) {
    return {
      locationCity: parts[0],
      locationState: parts[1],
      locationCountry: null,
    };
  }

  return {
    locationCity: parts[0] || null,
    locationState: parts[1] || null,
    locationCountry: parts.slice(2).join(', ') || null,
  };
};

const inferLevel = (title = '') => {
  const normalized = title.toLowerCase();

  if (normalized.includes('intern')) return 'Intern';
  if (normalized.includes('principal')) return 'Principal';
  if (normalized.includes('staff')) return 'Staff';
  if (normalized.includes('lead')) return 'Lead';
  if (normalized.includes('senior')) return 'Senior';
  if (normalized.includes('junior')) return 'Junior';

  return 'Mid';
};

const inferSkills = (text = '') => {
  const normalized = text.toLowerCase();
  const dictionary = [
    'react',
    'typescript',
    'javascript',
    'node.js',
    'node',
    'next.js',
    'next',
    'redux',
    'graphql',
    'mysql',
    'aws',
    'css',
    'html',
    'tailwind',
    'express',
    'python',
  ];

  return dictionary
    .filter((skill) => normalized.includes(skill))
    .map((skill) => {
      if (skill === 'node') return 'Node.js';
      if (skill === 'next') return 'Next.js';
      return skill
        .split(/[\s.]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('.');
    })
    .filter((skill, index, array) => array.indexOf(skill) === index);
};

const extractGreenhouseLists = (html = '') => {
  const $ = load(html);
  const responsibilities = [];
  const qualifications = [];

  $('h1, h2, h3, h4, strong, b').each((_, element) => {
    const headingText = $(element).text().trim().toLowerCase();
    const listItems = $(element).nextAll('ul').first().find('li');

    if (!listItems.length) {
      return;
    }

    const values = listItems
      .map((__, listItem) => $(listItem).text().trim())
      .get()
      .filter(Boolean);

    if (headingText.includes('responsib')) {
      responsibilities.push(...values);
    }

    if (
      headingText.includes('qualif') ||
      headingText.includes('requirement') ||
      headingText.includes('what you bring')
    ) {
      qualifications.push(...values);
    }
  });

  return {
    responsibilities: responsibilities.filter((value, index, array) => array.indexOf(value) === index),
    qualifications: qualifications.filter((value, index, array) => array.indexOf(value) === index),
  };
};

const mapGreenhouseJob = (sourceConfig, job) => {
  const description = stripHtml(job.content || '');
  const location = parseLocationString(job.location?.name || '');
  const extractedLists = extractGreenhouseLists(job.content || '');
  const normalizedText = `${job.title}\n${description}`;

  return {
    title: job.title,
    company: sourceConfig.companyName,
    description,
    responsibilities: extractedLists.responsibilities,
    qualifications: extractedLists.qualifications,
    locationCity: location.locationCity,
    locationState: location.locationState,
    locationCountry: location.locationCountry,
    jobType: null,
    workMode: /(remote)/i.test(normalizedText)
      ? 'Remote'
      : /(hybrid)/i.test(normalizedText)
        ? 'Hybrid'
        : null,
    salaryMin: null,
    salaryMax: null,
    salaryCurrency: null,
    experienceMin: null,
    experienceMax: null,
    level: inferLevel(job.title),
    skills: inferSkills(normalizedText),
    companyWebsite: sourceConfig.companyWebsite,
    officialEmail: null,
    hrEmail: null,
    contactPerson: null,
    postedDate: job.updated_at ? new Date(job.updated_at) : null,
    expiryDate: null,
    source: sourceConfig.sourceLabel,
    sourceUrl: job.absolute_url || null,
    externalJobId: String(job.id),
  };
};

const mapLeverJob = (sourceConfig, job) => {
  const description = [job.descriptionPlain, job.additionalPlain].filter(Boolean).join('\n\n').trim();
  const location = parseLocationString(job.categories?.location || '');
  const leverLists = Array.isArray(job.lists) ? job.lists : [];
  const responsibilities = [];
  const qualifications = [];

  leverLists.forEach((list) => {
    const plainText = stripHtml(list.content || '');
    const lines = plainText
      .split('\n')
      .map((line) => line.replace(/^[\s*-]+/, '').trim())
      .filter(Boolean);
    const heading = String(list.text || '').toLowerCase();

    if (heading.includes('responsib')) responsibilities.push(...lines);
    if (
      heading.includes('requirement') ||
      heading.includes('qualif') ||
      heading.includes('what you bring')
    ) {
      qualifications.push(...lines);
    }
  });

  const salaryRange = job.salaryRange || null;
  const normalizedText = `${job.text}\n${description}`;

  return {
    title: job.text,
    company: sourceConfig.companyName,
    description,
    responsibilities,
    qualifications,
    locationCity: location.locationCity,
    locationState: location.locationState,
    locationCountry: location.locationCountry || job.country || null,
    jobType: job.categories?.commitment || null,
    workMode:
      job.workplaceType === 'on-site'
        ? 'On-site'
        : job.workplaceType
          ? job.workplaceType.charAt(0).toUpperCase() + job.workplaceType.slice(1)
          : null,
    salaryMin: salaryRange?.min ?? null,
    salaryMax: salaryRange?.max ?? null,
    salaryCurrency: salaryRange?.currency ?? null,
    experienceMin: null,
    experienceMax: null,
    level: job.categories?.level || inferLevel(job.text),
    skills: inferSkills(normalizedText),
    companyWebsite: sourceConfig.companyWebsite,
    officialEmail: null,
    hrEmail: null,
    contactPerson: null,
    postedDate: null,
    expiryDate: null,
    source: sourceConfig.sourceLabel,
    sourceUrl: job.hostedUrl || job.applyUrl || null,
    externalJobId: String(job.id),
  };
};

const syncGreenhouseSource = async (sourceConfig) => {
  const payload = await fetchJson(
    `https://boards-api.greenhouse.io/v1/boards/${sourceConfig.boardToken}/jobs?content=true`
  );
  const jobs = Array.isArray(payload.jobs) ? payload.jobs : [];

  await deactivateJobsBySource(sourceConfig.sourceLabel);

  const syncedJobs = [];
  for (const job of jobs) {
    syncedJobs.push(await upsertExternalJob(mapGreenhouseJob(sourceConfig, job)));
  }

  return syncedJobs;
};

const syncLeverSource = async (sourceConfig) => {
  const baseUrl =
    sourceConfig.region === 'eu'
      ? 'https://api.eu.lever.co/v0/postings'
      : 'https://api.lever.co/v0/postings';

  const payload = await fetchJson(`${baseUrl}/${sourceConfig.site}?mode=json&limit=100`);
  const jobs = Array.isArray(payload) ? payload : [];

  await deactivateJobsBySource(sourceConfig.sourceLabel);

  const syncedJobs = [];
  for (const job of jobs) {
    syncedJobs.push(await upsertExternalJob(mapLeverJob(sourceConfig, job)));
  }

  return syncedJobs;
};

class LiveJobSyncService {
  async syncLiveJobs({ force = false } = {}) {
    const now = Date.now();
    const activeJobCount = await countActiveJobs();

    if (!force && activeJobCount > 0 && syncState.lastSyncAt && now - syncState.lastSyncAt < LIVE_SYNC_INTERVAL_MS) {
      return { synced: false, reason: 'recent-sync' };
    }

    if (syncState.inFlight) {
      return syncState.inFlight;
    }

    syncState.inFlight = (async () => {
      const sources = getLiveJobSources();
      const sourceLabels = sources.map((source) => source.sourceLabel);

      await deleteJobsNotInSources(sourceLabels);
      await deactivateJobsBySourcePrefix('Starter catalog');

      const results = await Promise.allSettled(
        sources.map(async (sourceConfig) => {
          if (sourceConfig.provider === 'greenhouse') {
            const jobs = await syncGreenhouseSource(sourceConfig);
            return { source: sourceConfig.sourceLabel, jobsSynced: jobs.length };
          }

          if (sourceConfig.provider === 'lever') {
            const jobs = await syncLeverSource(sourceConfig);
            return { source: sourceConfig.sourceLabel, jobsSynced: jobs.length };
          }

          return { source: sourceConfig.sourceLabel, jobsSynced: 0 };
        })
      );

      syncState.lastSyncAt = Date.now();

      const summary = results.map((result) =>
        result.status === 'fulfilled'
          ? { success: true, ...result.value }
          : { success: false, error: result.reason?.message || 'Unknown sync error' }
      );

      const successfulSyncs = summary.filter((result) => result.success);
      const deletedInactiveJobs = successfulSyncs.length > 0 ? await deleteInactiveJobs() : 0;

      return {
        synced: true,
        results: summary,
        deletedInactiveJobs,
      };
    })();

    try {
      return await syncState.inFlight;
    } finally {
      syncState.inFlight = null;
    }
  }
}

export default new LiveJobSyncService();
