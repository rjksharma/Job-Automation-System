import { create } from 'zustand';
import apiService from '../services/apiService.js';

const mergeProfile = (currentProfile, updates) => ({
  ...(currentProfile || {}),
  ...(updates || {}),
});

const deriveTrackingStatus = (tracking = {}, patch = {}) => {
  const applicationStatus = patch.applicationStatus || tracking.applicationStatus;
  if (applicationStatus) {
    return applicationStatus;
  }

  if (patch.status) {
    return patch.status;
  }

  const isQueued = patch.isQueued ?? tracking.isQueued;
  const isSaved = patch.isSaved ?? tracking.isSaved;

  if (isQueued) {
    return 'Queued';
  }

  if (isSaved) {
    return 'Saved';
  }

  return tracking.status || 'Discovered';
};

const updateJobTracking = (job, patch = {}) => {
  if (!job) {
    return job;
  }

  const currentTracking = job.tracking || {};

  return {
    ...job,
    tracking: {
      ...currentTracking,
      ...patch,
      status: deriveTrackingStatus(currentTracking, patch),
    },
  };
};

const updateJobTrackingInList = (jobs = [], jobId, patch = {}) =>
  jobs.map((job) => (String(job._id) === String(jobId) ? updateJobTracking(job, patch) : job));

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: Boolean(localStorage.getItem('token')),
  error: null,

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.register(userData);
      apiService.setToken(response.token);
      set({ user: response.user, token: response.token, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.login(email, password);
      apiService.setToken(response.token);
      set({ user: response.user, token: response.token, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, loading: false, error: null });
  },

  verifyToken: async () => {
    set({ loading: true });
    try {
      const response = await apiService.verifyToken();
      set({ user: response.user, loading: false });
      return response;
    } catch (error) {
      localStorage.removeItem('token');
      set({ loading: false, user: null, token: null });
      throw error;
    }
  },
}));

export const useUserStore = create((set, get) => ({
  profile: null,
  loading: false,
  error: null,

  getProfile: async () => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.getUserProfile();
      set({ profile: response.user, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.updateUserProfile(data);
      set({
        profile: mergeProfile(get().profile, response.user),
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updatePreferences: async (preferences) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.updateJobPreferences(preferences);
      set({
        profile: {
          ...mergeProfile(get().profile),
          jobPreferences: response.preferences,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateAutomationSettings: async (settings) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.updateAutomationSettings(settings);
      set({
        profile: {
          ...mergeProfile(get().profile),
          automationSettings: response.automationSettings,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  uploadPhoto: async (file) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.uploadPhoto(file);
      set({
        profile: {
          ...mergeProfile(get().profile, response.user),
          photoUrl: response.photoUrl,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  uploadCV: async (file) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.uploadCV(file);
      const currentProfile = get().profile || {};
      const currentCvs = currentProfile.cvs || [];

      set({
        profile: {
          ...mergeProfile(currentProfile, response.user),
          cvs: response.cvs || [...currentCvs, response.cv],
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteCV: async (cvIndex) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.deleteCV(cvIndex);
      set({
        profile: {
          ...mergeProfile(get().profile, response.user),
          cvs: response.cvs || [],
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addExperience: async (experienceData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.addExperience(experienceData);
      set({
        profile: {
          ...mergeProfile(get().profile),
          experiences: response.experiences,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateExperience: async (experienceIndex, experienceData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.updateExperience(experienceIndex, experienceData);
      set({
        profile: {
          ...mergeProfile(get().profile),
          experiences: response.experiences,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteExperience: async (experienceIndex) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.deleteExperience(experienceIndex);
      set({
        profile: {
          ...mergeProfile(get().profile),
          experiences: response.experiences,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addSkill: async (skillData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.addSkill(skillData);
      set({
        profile: {
          ...mergeProfile(get().profile),
          skills: response.skills,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateSkill: async (skillIndex, skillData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.updateSkill(skillIndex, skillData);
      set({
        profile: {
          ...mergeProfile(get().profile),
          skills: response.skills,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteSkill: async (skillIndex) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.deleteSkill(skillIndex);
      set({
        profile: {
          ...mergeProfile(get().profile),
          skills: response.skills,
        },
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },
}));

export const useJobsStore = create((set, get) => ({
  jobs: [],
  trackedJobs: [],
  savedJobs: [],
  savedJobIds: [],
  queuedJobIds: [],
  selectedJob: null,
  loading: false,
  error: null,
  filters: {},
  trackingSummary: {
    trackedTotal: 0,
    savedTotal: 0,
    queuedTotal: 0,
    appliedTotal: 0,
  },

  searchJobs: async (filters) => {
    set({ loading: true, error: null, filters });
    try {
      const response = await apiService.searchJobs(filters);
      set({
        jobs: response.jobs || [],
        selectedJob: response.jobs?.[0] || null,
        queuedJobIds: response.queuedJobIds || get().queuedJobIds,
        savedJobIds: response.savedJobIds || get().savedJobIds,
        trackingSummary: response.trackingSummary || get().trackingSummary,
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getJobDetails: async (jobId) => {
    set({ loading: true, error: null });
    try {
      const job = await apiService.getJobDetails(jobId);
      set({ selectedJob: job, loading: false });
      return job;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  startScraping: async (sources, criteria) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.startJobScraping(sources, criteria);
      set({
        jobs: response.jobs || [],
        selectedJob: response.jobs?.[0] || null,
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getSavedJobs: async () => {
    set({ error: null });
    try {
      const response = await apiService.getSavedJobs();
      set({
        savedJobs: response.savedJobs || [],
        savedJobIds: response.savedJobIds || [],
        queuedJobIds: response.queuedJobIds || get().queuedJobIds,
        trackingSummary: response.trackingSummary || get().trackingSummary,
      });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  saveJob: async (jobId) => {
    try {
      const response = await apiService.saveJob(jobId);
      const normalizedJobId =
        Number.isNaN(Number(response.jobId)) ? response.jobId : Number(response.jobId);
      const currentSavedJobIds = get().savedJobIds;
      const currentSavedJobs = get().savedJobs;
      const activeJobs = get().jobs;

      const nextSavedJobIds = response.saved
        ? [...new Set([...currentSavedJobIds, normalizedJobId])]
        : currentSavedJobIds.filter((savedJobId) => String(savedJobId) !== String(normalizedJobId));

      const nextSavedJobs = response.saved
        ? [
            ...currentSavedJobs.filter((job) => String(job._id) !== String(normalizedJobId)),
            ...activeJobs.filter((job) => String(job._id) === String(normalizedJobId)),
          ]
        : currentSavedJobs.filter((job) => String(job._id) !== String(normalizedJobId));

      set({
        savedJobIds: response.savedJobIds || nextSavedJobIds,
        savedJobs: nextSavedJobs,
        jobs: updateJobTrackingInList(get().jobs, normalizedJobId, {
          isSaved: response.saved,
        }),
        trackedJobs: updateJobTrackingInList(get().trackedJobs, normalizedJobId, {
          isSaved: response.saved,
        }),
        selectedJob:
          String(get().selectedJob?._id) === String(normalizedJobId)
            ? updateJobTracking(get().selectedJob, { isSaved: response.saved })
            : get().selectedJob,
        trackingSummary: response.trackingSummary || get().trackingSummary,
        error: null,
      });

      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  toggleQueuedJob: async (jobId) => {
    try {
      const response = await apiService.toggleQueuedJob(jobId);
      const normalizedJobId =
        Number.isNaN(Number(response.jobId)) ? response.jobId : Number(response.jobId);

      set({
        queuedJobIds: response.queuedJobIds || get().queuedJobIds,
        jobs: updateJobTrackingInList(get().jobs, normalizedJobId, {
          isQueued: response.queued,
          status: response.queued ? 'Queued' : undefined,
        }),
        trackedJobs: updateJobTrackingInList(get().trackedJobs, normalizedJobId, {
          isQueued: response.queued,
          status: response.queued ? 'Queued' : undefined,
        }),
        selectedJob:
          String(get().selectedJob?._id) === String(normalizedJobId)
            ? updateJobTracking(get().selectedJob, {
                isQueued: response.queued,
                status: response.queued ? 'Queued' : undefined,
              })
            : get().selectedJob,
        trackingSummary: response.trackingSummary || get().trackingSummary,
        error: null,
      });

      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  getTrackedJobs: async () => {
    set({ error: null });
    try {
      const response = await apiService.getTrackedJobs();
      set({
        trackedJobs: response.trackedJobs || [],
        queuedJobIds: response.queuedJobIds || [],
        savedJobIds: response.savedJobIds || get().savedJobIds,
        trackingSummary: response.trackingSummary || get().trackingSummary,
      });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));

export const useApplicationsStore = create((set, get) => ({
  applications: [],
  stats: {},
  loading: false,
  error: null,

  getApplications: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.getApplications(filters);
      set({ applications: response.applications || [], loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getStats: async () => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.getApplicationStats();
      set({ stats: response, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  applyForJob: async (jobId, coverLetter = '') => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.applyForJob(jobId, coverLetter);
      set({
        applications: [response.application, ...get().applications],
        loading: false,
      });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  autoApplyJobs: async (jobIds) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.autoApplyJobs(jobIds);
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateStatus: async (applicationId, status) => {
    try {
      const response = await apiService.updateApplicationStatus(applicationId, status);
      const applications = get().applications.map((app) =>
        String(app._id) === String(applicationId)
          ? response.application || { ...app, status }
          : app
      );
      set({ applications, error: null });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  bookmarkApplication: async (applicationId) => {
    try {
      const response = await apiService.bookmarkApplication(applicationId);
      const applications = get().applications.map((app) =>
        String(app._id) === String(applicationId)
          ? { ...app, isBookmarked: response.isBookmarked }
          : app
      );
      set({ applications, error: null });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));
