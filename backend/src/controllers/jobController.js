/**
 * Job Controller
 * Handles job search and listing operations
 */

import { findJobById, searchJobs as findJobs } from '../repositories/jobRepository.js';
import {
  createSavedJob,
  deleteSavedJob,
  findSavedJobByUserAndJob,
  listSavedJobIdsByUser,
  listSavedJobsByUser,
} from '../repositories/savedJobRepository.js';

export const searchJobs = async (req, res) => {
  try {
    const jobs = await findJobs(req.query);

    res.json({
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error('Search jobs error:', error);
    res.status(500).json({ error: 'Failed to search jobs' });
  }
};

export const getJobDetails = async (req, res) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
};

export const startJobScraping = async (req, res) => {
  try {
    const { sources } = req.body;

    if (!sources || !Array.isArray(sources) || sources.length === 0) {
      return res.status(400).json({ error: 'At least one source is required' });
    }

    const jobs = [];

    res.json({
      message: 'Job scraping started',
      jobsFound: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ error: 'Failed to start scraping' });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const [savedJobs, savedJobIds] = await Promise.all([
      listSavedJobsByUser(req.userId),
      listSavedJobIdsByUser(req.userId),
    ]);

    res.json({
      count: savedJobs.length,
      savedJobs,
      savedJobIds,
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

      return res.json({
        message: 'Job removed from saved jobs',
        saved: false,
        jobId: Number(jobId),
      });
    }

    await createSavedJob(req.userId, jobId);

    res.status(201).json({
      message: 'Job saved successfully',
      saved: true,
      jobId: Number(jobId),
    });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Failed to save job' });
  }
};
