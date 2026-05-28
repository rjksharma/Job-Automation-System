/**
 * Application Controller
 * Handles job application operations
 */

import Application from '../models/Application.js';
import applicationService from '../services/applicationService.js';

export const getApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { userId: req.userId };
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const applications = await Application.find(query)
      .populate('jobId')
      .skip(skip)
      .limit(Number(limit))
      .sort({ appliedDate: -1 });

    const total = await Application.countDocuments(query);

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
    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(application);
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
};

export const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    // Check if already applied
    const existingApplication = await Application.findOne({
      userId: req.userId,
      jobId,
    });

    if (existingApplication) {
      return res.status(409).json({ error: 'Already applied for this job' });
    }

    const application = new Application({
      userId: req.userId,
      jobId,
      coverLetter,
      applicationMethod: 'Manual',
    });

    await application.save();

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

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    application.status = status;
    application.lastStatusUpdate = new Date();
    await application.save();

    res.json({
      message: 'Application status updated',
      application,
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const getApplicationStats = async (req, res) => {
  try {
    const userId = req.userId;

    const total = await Application.countDocuments({ userId });
    const applied = await Application.countDocuments({ userId, status: 'Applied' });
    const shortlisted = await Application.countDocuments({ userId, status: 'Shortlisted' });
    const rejected = await Application.countDocuments({ userId, status: 'Rejected' });

    const responseRate = total > 0 ? Math.round(((applied + shortlisted + rejected) / total) * 100) : 0;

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
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    application.isBookmarked = !application.isBookmarked;
    await application.save();

    res.json({
      message: 'Bookmark updated',
      isBookmarked: application.isBookmarked,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update bookmark' });
  }
};
