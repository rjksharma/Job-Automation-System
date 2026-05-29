/**
 * Application Controller
 * Handles job application operations
 */

import {
  countApplications,
  countApplicationsByStatus,
  createApplication,
  findApplicationById,
  findApplicationByUserAndJob,
  listApplications,
  toggleApplicationBookmark,
  updateApplicationStatus as persistApplicationStatus,
} from '../repositories/applicationRepository.js';
import { findJobById } from '../repositories/jobRepository.js';
import { upsertTrackedJob } from '../repositories/userJobMatchRepository.js';
import applicationService from '../services/applicationService.js';

export const getApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const applications = await listApplications({
      userId: req.userId,
      status,
      page,
      limit,
    });

    const total = await countApplications({ userId: req.userId, status });

    res.json({
      total,
      page: Number(page),
      limit: Number(limit),
      applications,
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
};

export const getApplicationDetails = async (req, res) => {
  try {
    const application = await findApplicationById(req.params.id);

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (String(application.userId) !== String(req.userId)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const job = await findJobById(application.jobId);

    res.json({
      ...application,
      ...(job ? { job } : {}),
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
};

export const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    const job = await findJobById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const existingApplication = await findApplicationByUserAndJob(req.userId, jobId);
    if (existingApplication) {
      return res.status(409).json({ error: 'Already applied for this job' });
    }

    const application = await createApplication({
      userId: req.userId,
      jobId,
      jobTitle: job.title,
      company: job.company,
      coverLetter,
      applicationMethod: 'Manual',
      status: 'Applied',
    });

    await upsertTrackedJob(req.userId, jobId, {
      trackingStatus: 'Applied',
      isQueued: false,
      touchAction: true,
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
};

export const autoApplyJobs = async (req, res) => {
  try {
    const { jobIds } = req.body;

    if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) {
      return res.status(400).json({ error: 'Job IDs required' });
    }

    const results = await applicationService.bulkAutoApply(req.userId, jobIds);

    res.json({
      message: 'Auto apply initiated',
      results,
    });
  } catch (error) {
    console.error('Auto apply error:', error);
    res.status(500).json({ error: 'Failed to auto apply' });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const application = await findApplicationById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (String(application.userId) !== String(req.userId)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedApplication = await persistApplicationStatus(req.params.id, status);
    await upsertTrackedJob(req.userId, application.jobId, {
      trackingStatus: status,
      isQueued: false,
      touchAction: true,
    });

    res.json({
      message: 'Application status updated',
      application: updatedApplication,
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const getApplicationStats = async (req, res) => {
  try {
    const userId = req.userId;

    const total = await countApplications({ userId });
    const applied = await countApplicationsByStatus(userId, 'Applied');
    const viewed = await countApplicationsByStatus(userId, 'Viewed');
    const shortlisted = await countApplicationsByStatus(userId, 'Shortlisted');
    const interview = await countApplicationsByStatus(userId, 'Interview');
    const offer = await countApplicationsByStatus(userId, 'Offer');
    const rejected = await countApplicationsByStatus(userId, 'Rejected');

    const responseRate =
      total > 0 ? Math.round(((viewed + shortlisted + interview + offer + rejected) / total) * 100) : 0;

    res.json({
      totalApplications: total,
      applied,
      shortlisted,
      rejected,
      responseRate: `${responseRate}%`,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
};

export const bookmarkApplication = async (req, res) => {
  try {
    const application = await findApplicationById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (String(application.userId) !== String(req.userId)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedApplication = await toggleApplicationBookmark(req.params.id);

    res.json({
      message: 'Bookmark updated',
      isBookmarked: updatedApplication.isBookmarked,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update bookmark' });
  }
};
