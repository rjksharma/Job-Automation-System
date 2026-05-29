/**
 * Job Controller
 * Handles job search and listing operations
 */

import { findJobById, searchJobs as findJobs } from '../repositories/jobRepository.js';
import { findUserById } from '../repositories/userRepository.js';
import liveJobSyncService from '../services/liveJobSyncService.js';
import jobMatchService from '../services/jobMatchService.js';
import jobScrapingService from '../services/jobScrapingService.js';
import {
  createSavedJob,
  deleteSavedJob,
  findSavedJobByUserAndJob,
  listSavedJobIdsByUser,
  listSavedJobsByUser,
} from '../repositories/savedJobRepository.js';
import {
  findTrackedJobByUserAndJob,
  getJobTrackingSummary,
  listQueuedJobIdsByUser,
  listTrackedJobsByJobIds,
  listTrackedJobsByUser,
  syncTrackedJobsForUser,
  upsertTrackedJob,
} from '../repositories/userJobMatchRepository.js';

const hasAnyFilterValue = (value) =>
  Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== '';

const dedupeJobsById = (jobs = []) => {
  const seenJobIds = new Set();
  const uniqueJobs = [];

  for (const job of jobs) {
    if (!job?._id || seenJobIds.has(String(job._id))) {
      continue;
    }

    seenJobIds.add(String(job._id));
    uniqueJobs.push(job);
  }

  return uniqueJobs;
};

const buildSearchStrategies = (filters, user) => {
  const profileSkills = (user?.skills || []).map((skill) => skill.skillName).filter(Boolean).slice(0, 12);
  const effectiveSkills = []
    .concat(Array.isArray(filters.skills) ? filters.skills : filters.skills ? [filters.skills] : [])
    .concat(profileSkills)
    .filter(Boolean);

  return [
    {
      name: 'strict-profile-search',
      filters,
    },
    {
      name: 'role-and-skills',
      filters: {
        ...filters,
        location: [],
        jobType: [],
        skills: effectiveSkills,
      },
    },
    {
      name: 'skills-and-salary',
      filters: {
        ...filters,
        title: [],
        location: [],
        jobType: [],
        skills: effectiveSkills,
      },
    },
    {
      name: 'recent-live-jobs',
      filters: {
        title: [],
        company: filters.company || [],
        location: [],
        jobType: [],
        skills: effectiveSkills,
        minSalary: filters.minSalary,
        maxSalary: filters.maxSalary,
      },
    },
  ];
};

const findJobsWithFallback = async (filters, user) => {
  const strategies = buildSearchStrategies(filters, user);
  const collectedJobs = [];
  const attemptedStrategies = [];
  let strictMatchCount = 0;
  let chosenStrategy = strategies[0]?.name || 'strict-profile-search';

  for (const strategy of strategies) {
    attemptedStrategies.push(strategy.name);
    const result = await findJobs(strategy.filters);

    if (strategy.name === 'strict-profile-search') {
      strictMatchCount = result.length;
    }

    collectedJobs.push(...result);

    const uniqueJobs = dedupeJobsById(collectedJobs);
    if (uniqueJobs.length >= 25 || (strategy.name === 'strict-profile-search' && result.length >= 10)) {
      chosenStrategy = strategy.name;
      return {
        jobs: uniqueJobs,
        strictMatchCount,
        attemptedStrategies,
        chosenStrategy,
      };
    }
  }

  return {
    jobs: dedupeJobsById(collectedJobs),
    strictMatchCount,
    attemptedStrategies,
    chosenStrategy: strictMatchCount > 0 ? 'strict-profile-search' : chosenStrategy,
  };
};

const findCurrentMarketJobs = async (filters, { forceRefresh = false } = {}) => {
  try {
    const result = await jobScrapingService.scrapeNaukri(filters, {
      maxResults: 40,
      detailFetchCount: forceRefresh ? 8 : 5,
      maxPagesPerPlan: forceRefresh ? 2 : 1,
    });

    return {
      source: 'Naukri',
      jobs: result.jobs || [],
      attemptedSources: ['Naukri'],
      detailHydratedCount: result.detailHydratedCount || 0,
      searchPlans: result.searchPlans || [],
      error: null,
    };
  } catch (error) {
    return {
      source: 'Naukri',
      jobs: [],
      attemptedSources: ['Naukri'],
      detailHydratedCount: 0,
      searchPlans: [],
      error: error.message,
    };
  }
};

export const searchJobs = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const effectiveFilters = jobMatchService.buildEffectiveFilters(req.query, user);
    const shouldForceRefresh = String(req.query.refresh || '').toLowerCase() === 'true';
    const liveMarketResult = await findCurrentMarketJobs(effectiveFilters, {
      forceRefresh: shouldForceRefresh,
    });
    const usingLiveMarket = liveMarketResult.jobs.length > 0;
    let syncResult = null;
    let searchResult;

    if (usingLiveMarket) {
      searchResult = {
        jobs: liveMarketResult.jobs,
        strictMatchCount: liveMarketResult.jobs.length,
        attemptedStrategies: ['naukri-live-market'],
        chosenStrategy: 'naukri-live-market',
      };
    } else {
      syncResult = await liveJobSyncService.syncLiveJobs({ force: shouldForceRefresh });
      searchResult = await findJobsWithFallback(effectiveFilters, user);
    }

    const jobs = searchResult.jobs;
    const hasProfileSignals = Object.values(effectiveFilters).some(hasAnyFilterValue);
    const scoredJobs = jobs
      .map((job) => ({
        jobId: job._id,
        ...jobMatchService.scoreJobForUser(job, user, effectiveFilters),
      }))
      .sort((left, right) => right.matchScore - left.matchScore);
    const minimumMatchScore = usingLiveMarket ? 35 : 45;
    let jobsWithMatches = scoredJobs.filter(
      (job) => !hasProfileSignals || job.matchScore >= minimumMatchScore
    );

    if (usingLiveMarket && jobsWithMatches.length === 0 && scoredJobs.length > 0) {
      jobsWithMatches = scoredJobs.slice(0, 25);
    }

    await syncTrackedJobsForUser(req.userId, jobsWithMatches, { searchFilters: effectiveFilters });

    const [trackedJobs, trackingSummary, queuedJobIds, savedJobIds] = await Promise.all([
      listTrackedJobsByJobIds(
        req.userId,
        jobsWithMatches.map((job) => job.jobId)
      ),
      getJobTrackingSummary(req.userId),
      listQueuedJobIdsByUser(req.userId),
      listSavedJobIdsByUser(req.userId),
    ]);
    const orderedTrackedJobs = [...trackedJobs].sort(
      (left, right) => (right.tracking?.matchScore || 0) - (left.tracking?.matchScore || 0)
    );
    const usedFallback = !usingLiveMarket && searchResult.strictMatchCount === 0 && orderedTrackedJobs.length > 0;
    const message = usingLiveMarket
      ? orderedTrackedJobs.length === 0
        ? 'Naukri returned live jobs from the current market, but none matched your profile closely enough. Try widening your role or location filters and refresh again.'
        : shouldForceRefresh
          ? `Live Naukri jobs refreshed. Loaded ${orderedTrackedJobs.length} matching roles from the current market.`
          : `Loaded ${orderedTrackedJobs.length} live Naukri jobs from the current market.`
      : usedFallback
        ? 'No exact live Naukri jobs matched every saved filter, so the feed is showing the best recent matches from your profile skills and role signals.'
        : orderedTrackedJobs.length === 0
          ? 'No live jobs matched yet. Try widening role or location filters, then refresh the live feed.'
          : shouldForceRefresh
            ? `Live jobs refreshed. Loaded ${orderedTrackedJobs.length} matching roles.`
            : `Loaded ${orderedTrackedJobs.length} matching live jobs.`;

    res.json({
      count: orderedTrackedJobs.length,
      jobs: orderedTrackedJobs,
      filters: effectiveFilters,
      trackingSummary,
      queuedJobIds,
      savedJobIds,
      message,
      searchMeta: {
        strictMatchCount: searchResult.strictMatchCount,
        usedFallback,
        usingLiveMarket,
        chosenStrategy: searchResult.chosenStrategy,
        attemptedStrategies: searchResult.attemptedStrategies,
        attemptedSources: liveMarketResult.attemptedSources,
        liveMarketError: liveMarketResult.error,
        liveMarketDetailHydratedCount: liveMarketResult.detailHydratedCount,
        liveMarketSearchPlans: liveMarketResult.searchPlans,
        syncResult,
      },
    });
  } catch (error) {
    console.error('Search jobs error:', error);
    res.status(500).json({ error: 'Failed to search jobs' });
  }
};

export const getJobDetails = async (req, res) => {
  try {
    let job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (
      /naukri/i.test(String(job.source || '')) &&
      req.query.refresh === 'true'
    ) {
      job = await jobScrapingService.refreshNaukriJobDetails(job);
    } else if (
      /naukri/i.test(String(job.source || '')) &&
      (!job.responsibilities?.length || !job.qualifications?.length)
    ) {
      job = await jobScrapingService.refreshNaukriJobDetails(job);
    }

    const trackedJob = await findTrackedJobByUserAndJob(req.userId, req.params.id);
    res.json(trackedJob ? { ...job, tracking: trackedJob.tracking } : job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
};

export const startJobScraping = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const criteria = jobMatchService.buildEffectiveFilters(req.body?.criteria || {}, user);
    const scrapeResult = await jobScrapingService.scrapeNaukri(criteria, {
      maxResults: 25,
      detailFetchCount: 5,
      maxPagesPerPlan: 2,
    });

    res.json({
      message: `Live Naukri job sync completed. Loaded ${scrapeResult.jobs.length} current-market roles.`,
      jobsFound: scrapeResult.jobs.length,
      jobs: scrapeResult.jobs,
      source: scrapeResult.source,
      detailHydratedCount: scrapeResult.detailHydratedCount,
    });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ error: 'Failed to start scraping' });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const [savedJobs, savedJobIds, trackingSummary, queuedJobIds] = await Promise.all([
      listSavedJobsByUser(req.userId),
      listSavedJobIdsByUser(req.userId),
      getJobTrackingSummary(req.userId),
      listQueuedJobIdsByUser(req.userId),
    ]);

    res.json({
      count: savedJobs.length,
      savedJobs,
      savedJobIds,
      queuedJobIds,
      trackingSummary,
    });
  } catch (error) {
    console.error('Get saved jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch saved jobs' });
  }
};

export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = await findJobById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const existingSavedJob = await findSavedJobByUserAndJob(req.userId, jobId);

    if (existingSavedJob) {
      await deleteSavedJob(req.userId, jobId);
      await upsertTrackedJob(req.userId, jobId, {
        isSaved: false,
        touchAction: true,
      });
      const [savedJobIds, trackingSummary] = await Promise.all([
        listSavedJobIdsByUser(req.userId),
        getJobTrackingSummary(req.userId),
      ]);

      return res.json({
        message: 'Job removed from saved jobs',
        saved: false,
        jobId: Number(jobId),
        savedJobIds,
        trackingSummary,
      });
    }

    await createSavedJob(req.userId, jobId);
    await upsertTrackedJob(req.userId, jobId, {
      isSaved: true,
      touchAction: true,
    });
    const [savedJobIds, trackingSummary] = await Promise.all([
      listSavedJobIdsByUser(req.userId),
      getJobTrackingSummary(req.userId),
    ]);

    res.status(201).json({
      message: 'Job saved successfully',
      saved: true,
      jobId: Number(jobId),
      savedJobIds,
      trackingSummary,
    });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Failed to save job' });
  }
};

export const toggleQueuedJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = await findJobById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const existingTrackedJob = await findTrackedJobByUserAndJob(req.userId, jobId);
    const currentTrackedStatus =
      existingTrackedJob?.tracking?.applicationStatus || existingTrackedJob?.tracking?.status;

    if (
      ['Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer', 'Rejected'].includes(
        currentTrackedStatus
      )
    ) {
      return res.status(409).json({ error: 'This job is already in your application pipeline.' });
    }

    const queued = !existingTrackedJob?.tracking?.isQueued;

    await upsertTrackedJob(req.userId, jobId, {
      isQueued: queued,
      touchAction: true,
    });

    const [queuedJobIds, trackingSummary] = await Promise.all([
      listQueuedJobIdsByUser(req.userId),
      getJobTrackingSummary(req.userId),
    ]);

    res.json({
      message: queued ? 'Job added to auto-apply queue' : 'Job removed from auto-apply queue',
      queued,
      jobId: Number(jobId),
      queuedJobIds,
      trackingSummary,
    });
  } catch (error) {
    console.error('Queue job error:', error);
    res.status(500).json({ error: 'Failed to update queued job' });
  }
};

export const getTrackedJobs = async (req, res) => {
  try {
    const [trackedJobs, trackingSummary, queuedJobIds, savedJobIds] = await Promise.all([
      listTrackedJobsByUser(req.userId),
      getJobTrackingSummary(req.userId),
      listQueuedJobIdsByUser(req.userId),
      listSavedJobIdsByUser(req.userId),
    ]);

    res.json({
      count: trackedJobs.length,
      trackedJobs,
      queuedJobIds,
      savedJobIds,
      trackingSummary,
    });
  } catch (error) {
    console.error('Get tracked jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch tracked jobs' });
  }
};
