import {
  createApplication,
  findApplicationByUserAndJob,
} from '../repositories/applicationRepository.js';
import { findJobById } from '../repositories/jobRepository.js';
import { upsertTrackedJob } from '../repositories/userJobMatchRepository.js';
import { findUserById } from '../repositories/userRepository.js';
import emailService from './emailService.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const hasSmtpConfiguration = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD
  );

const formatUserLocation = (location) =>
  [location?.city, location?.state, location?.country].filter(Boolean).join(', ');

class ApplicationService {
  /**
   * Auto apply to a job
   * @param {String} userId - User ID
   * @param {String} jobId - Job ID
   * @returns {Promise<Object>} Application result
   */
  async autoApplyToJob(userId, jobId) {
    try {
      console.log(`Auto applying job ${jobId} for user ${userId}`);

      const [user, job, existingApplication] = await Promise.all([
        findUserById(userId),
        findJobById(jobId),
        findApplicationByUserAndJob(userId, jobId),
      ]);

      if (!user) {
        throw new Error('User not found');
      }

      if (!job) {
        throw new Error('Job not found');
      }

      if (existingApplication) {
        await upsertTrackedJob(userId, jobId, {
          trackingStatus: existingApplication.status || 'Applied',
          isQueued: false,
          touchAction: true,
        });

        return {
          success: false,
          jobId,
          applicationId: existingApplication._id,
          status: 'skipped',
          message: 'Already applied for this job',
        };
      }

      const recruiterEmail = job.hrEmail || job.officialEmail || null;
      const latestResume = user.cvs?.[user.cvs.length - 1] || null;
      const applicantName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
      const coverLetter =
        user.bio?.trim() ||
        `I am interested in the ${job.title} role at ${job.company} and would love to be considered.`;

      let emailSent = false;
      let emailDetails = null;
      let notes = '';

      if (recruiterEmail && hasSmtpConfiguration()) {
        try {
          const result = await emailService.sendApplicationEmail({
            hrEmail: recruiterEmail,
            companyName: job.company,
            jobTitle: job.title,
            applicantName,
            applicantEmail: user.email,
            applicantPhone: user.phone,
            applicantLocation: formatUserLocation(user.location),
            coverLetter,
          });

          emailSent = true;
          emailDetails = {
            to: recruiterEmail,
            messageId: result.messageId || null,
            sentAt: new Date().toISOString(),
          };
          notes = 'Application created and outreach email sent.';
        } catch (error) {
          emailDetails = {
            to: recruiterEmail,
            attemptedAt: new Date().toISOString(),
            error: error.message,
          };
          notes = `Application created. Email step failed: ${error.message}`;
        }
      } else if (recruiterEmail) {
        emailDetails = {
          to: recruiterEmail,
          skippedReason: 'SMTP not configured',
        };
        notes = 'Application created. Email skipped because SMTP is not configured.';
      } else {
        notes = 'Application created. No recruiter email was available for this listing.';
      }

      const application = await createApplication({
        userId,
        jobId,
        jobTitle: job.title,
        company: job.company,
        coverLetter,
        applicationMethod: 'Auto',
        status: 'Applied',
        emailSent,
        emailDetails,
        resumeUsed: latestResume?.fileName || null,
        notes,
      });

      await upsertTrackedJob(userId, jobId, {
        trackingStatus: application.status || 'Applied',
        isQueued: false,
        touchAction: true,
      });

      return {
        success: true,
        jobId,
        applicationId: application._id,
        status: application.status,
        emailSent,
        message: notes,
      };
    } catch (error) {
      console.error('Auto apply error:', error);
      throw error;
    }
  }

  /**
   * Bulk auto apply to multiple jobs
   * @param {String} userId - User ID
   * @param {Array} jobIds - Array of Job IDs
   * @returns {Promise<Array>} Application results
   */
  async bulkAutoApply(userId, jobIds) {
    try {
      console.log(`Bulk applying ${jobIds.length} jobs for user ${userId}`);
      const results = [];

      for (const [index, jobId] of jobIds.entries()) {
        try {
          const result = await this.autoApplyToJob(userId, jobId);
          results.push(result);
        } catch (error) {
          results.push({
            success: false,
            jobId,
            status: 'failed',
            message: error.message,
          });
        }

        if (index < jobIds.length - 1) {
          await wait(250);
        }
      }

      return results;
    } catch (error) {
      console.error('Bulk apply error:', error);
      throw error;
    }
  }

  /**
   * Get application statistics
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Application statistics
   */
  async getApplicationStats(userId) {
    try {
      // TODO: Implement statistics calculation
      return {
        totalApplications: 0,
        applied: 0,
        shortlisted: 0,
        rejected: 0,
        responseRate: '0%',
      };
    } catch (error) {
      console.error('Statistics error:', error);
      throw error;
    }
  }

  /**
   * Update application status
   * @param {String} applicationId - Application ID
   * @param {String} status - New status
   * @returns {Promise<Object>} Updated application
   */
  async updateApplicationStatus(applicationId, status) {
    try {
      console.log(`Updating application ${applicationId} status to ${status}`);
      // TODO: Implement status update
      return { success: true, status };
    } catch (error) {
      console.error('Status update error:', error);
      throw error;
    }
  }
}

export default new ApplicationService();
