import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    jobTitle: String,
    company: String,
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer', 'Rejected', 'Withdrawn', 'Pending'],
      default: 'Pending',
    },
    applicationMethod: {
      type: String,
      enum: ['Auto', 'Manual'],
      default: 'Auto',
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
    emailDetails: {
      toEmail: String,
      subject: String,
      templateUsed: String,
      sentAt: Date,
      deliveryStatus: String,
    },
    coverLetter: String,
    resumeUsed: String,
    notes: String,
    lastStatusUpdate: Date,
    response: {
      receivedDate: Date,
      type: String, // 'Positive', 'Negative', 'Neutral'
      message: String,
    },
    followUps: [
      {
        date: Date,
        type: String,
        status: String,
      },
    ],
    salary: {
      type: Number,
      nullable: true,
    },
    isBookmarked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
