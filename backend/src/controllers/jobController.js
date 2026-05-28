/**
 * Job Controller
 * Handles job search and listing operations
 */

import Job from '../models/Job.js';
import jobScrapingService from '../services/jobScrapingService.js';

export const searchJobs = async (req, res) => {
  try {
    const { title, company, location, jobType, minSalary, maxSalary, keywords } = req.query;

    const query = {};

    if (title) query.title = { $regex: title, $options: 'i' };
    if (company) query.company = { $regex: company, $options: 'i' };
    if (location) query['location.city'] = { $regex: location, $options: 'i' };
    if (jobType) query.jobType = jobType;
    if (minSalary || maxSalary) {
      query['salary.min'] = {};
      if (minSalary) query['salary.min'].$gte = minSalary;
      if (maxSalary) query['salary.max'] = { $lte: maxSalary };
    }

    const jobs = await Job.find(query).limit(50);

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
    const job = await Job.findById(req.params.id);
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
    const { sources, criteria } = req.body;

    // Validate input
    if (!sources || !Array.isArray(sources) || sources.length === 0) {
      return res.status(400).json({ error: 'At least one source is required' });
    }

    // TODO: Implement scraping and return job count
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
    // TODO: Get saved jobs for user
    res.json({ savedJobs: [] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch saved jobs' });
  }
};

export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    // TODO: Implement job saving for user
    res.json({ message: 'Job saved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save job' });
  }
};
