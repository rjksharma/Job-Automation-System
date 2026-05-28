import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    description: String,
    responsibilities: [String],
    qualifications: [String],
    location: {
      city: String,
      state: String,
      country: String,
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'],
    },
    workMode: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
    },
    salary: {
      min: Number,
      max: Number,
      currency: String,
    },
    experienceRequired: {
      min: Number,
      max: Number,
    },
    level: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'],
    },
    skills: [String],
    companyWebsite: String,
    officialEmail: String,
    hrEmail: String,
    contactPerson: {
      name: String,
      email: String,
      phone: String,
    },
    postedDate: Date,
    expiryDate: Date,
    source: {
      type: String,
      enum: ['Naukri', 'LinkedIn', 'Company Website', 'Other'],
    },
    sourceUrl: String,
    jobId: String, // External ID from source
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
