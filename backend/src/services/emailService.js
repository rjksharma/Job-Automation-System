import nodemailer from 'nodemailer';

/**
 * Email Service
 * Handles sending emails to HR/Companies and users
 */

class EmailService {
  constructor() {
    // TODO: Configure with environment variables
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  /**
   * Send application email to HR
   * @param {Object} applicationData - Application details
   * @returns {Promise} Email sending result
   */
  async sendApplicationEmail(applicationData) {
    try {
      const { hrEmail, companyName, jobTitle, applicantName, applicantEmail } = applicationData;

      if (!hrEmail) {
        throw new Error('HR email not found');
      }

      const mailOptions = {
        from: process.env.SMTP_USER,
        to: hrEmail,
        subject: `Application for ${jobTitle} Position`,
        html: this.generateApplicationTemplate(applicationData),
        replyTo: applicantEmail,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Application email sent:', result.messageId);
      return result;
    } catch (error) {
      console.error('Error sending application email:', error);
      throw new Error('Failed to send application email');
    }
  }

  /**
   * Send verification email
   * @param {String} email - User email
   * @param {String} verificationLink - Verification link
   */
  async sendVerificationEmail(email, verificationLink) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Verify Your Account - Job Automation System',
        html: `
          <h2>Welcome to Job Automation System!</h2>
          <p>Please verify your email by clicking the link below:</p>
          <a href="${verificationLink}">${verificationLink}</a>
          <p>This link expires in 24 hours.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log('Verification email sent to:', email);
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   * @param {String} email - User email
   * @param {String} resetLink - Password reset link
   */
  async sendPasswordResetEmail(email, resetLink) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password Reset - Job Automation System',
        html: `
          <h2>Password Reset Request</h2>
          <p>Click the link below to reset your password:</p>
          <a href="${resetLink}">${resetLink}</a>
          <p>This link expires in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log('Password reset email sent to:', email);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  /**
   * Generate application email template
   * @private
   */
  generateApplicationTemplate(data) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Job Application</h2>
        <p>Dear Hiring Manager,</p>
        <p>I am writing to express my interest in the <strong>${data.jobTitle}</strong> position at <strong>${data.companyName}</strong>.</p>
        <p>With my experience and skills, I believe I am a strong candidate for this role.</p>
        
        <h3>Applicant Details:</h3>
        <ul>
          <li><strong>Name:</strong> ${data.applicantName}</li>
          <li><strong>Email:</strong> ${data.applicantEmail}</li>
          <li><strong>Phone:</strong> ${data.applicantPhone || 'N/A'}</li>
          <li><strong>Location:</strong> ${data.applicantLocation || 'N/A'}</li>
        </ul>

        <p>${data.coverLetter || ''}</p>

        <p>Thank you for considering my application. I look forward to hearing from you.</p>
        <p>Best regards,<br/>${data.applicantName}</p>
      </div>
    `;
  }
}

export default new EmailService();
