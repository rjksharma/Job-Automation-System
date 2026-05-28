import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    phone: {
      type: String,
      trim: true,
    },
    photoUrl: {
      type: String,
    },
    location: {
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    bio: String,
    website: String,
    linkedInProfile: String,
    experiences: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Experience',
      },
    ],
    skills: [
      {
        skillName: String,
        proficiency: {
          type: String,
          enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
        },
        yearsOfExperience: Number,
      },
    ],
    cvs: [
      {
        fileName: String,
        url: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    jobPreferences: {
      preferredRoles: [String],
      preferredLocations: [String],
      preferredJobTypes: [String], // 'Remote', 'Hybrid', 'On-site'
      minSalary: Number,
      maxSalary: Number,
      experienceLevel: String,
      willingToRelocate: Boolean,
      noticePeriod: String,
    },
    automationSettings: {
      autoApply: {
        type: Boolean,
        default: false,
      },
      maxApplicationsPerDay: {
        type: Number,
        default: 10,
      },
      keywordFilters: [String],
      excludeKeywords: [String],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
