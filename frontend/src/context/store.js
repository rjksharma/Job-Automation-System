import { create } from 'zustand';
import apiService from '../services/apiService.js';

/**
 * Auth Store
 */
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
    set({ user: null, token: null });
  },

  verifyToken: async () => {
    set({ loading: true });
    try {
      const response = await apiService.verifyToken();
      set({ user: response.user, loading: false });
      return response;
    } catch (error) {
      set({ loading: false });
      localStorage.removeItem('token');
      set({ user: null, token: null });
      throw error;
    }
  },
}));

/**
 * User Store
 */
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
      set({ profile: response.user, loading: false });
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
      set({ loading: false });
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
      const currentProfile = get().profile || {};
      set({
        profile: {
          ...currentProfile,
          ...(response.user || {}),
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
          ...currentProfile,
          ...(response.user || {}),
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

  addSkill: async (skillData) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.addSkill(skillData);
      const currentProfile = get().profile || {};
      set({ profile: { ...currentProfile, skills: response.skills }, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },
}));

/**
 * Jobs Store
 */
export const useJobsStore = create((set) => ({
  jobs: [],
  loading: false,
  error: null,
  filters: {},

  searchJobs: async (filters) => {
    set({ loading: true, error: null, filters });
    try {
      const response = await apiService.searchJobs(filters);
      set({ jobs: response.jobs, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  startScraping: async (sources, criteria) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.startJobScraping(sources, criteria);
      set({ jobs: response.jobs, loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  saveJob: async (jobId) => {
    try {
      return await apiService.saveJob(jobId);
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));

/**
 * Applications Store
 */
export const useApplicationsStore = create((set, get) => ({
  applications: [],
  stats: {},
  loading: false,
  error: null,

  getApplications: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await apiService.getApplications(filters);
      set({ applications: response.applications, loading: false });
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
      const current = get().applications;
      set({ applications: [...current, response.application], loading: false });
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
      const apps = get().applications.map((app) =>
        app._id === applicationId ? { ...app, status } : app
      );
      set({ applications: apps });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  bookmarkApplication: async (applicationId) => {
    try {
      const response = await apiService.bookmarkApplication(applicationId);
      const apps = get().applications.map((app) =>
        app._id === applicationId ? { ...app, isBookmarked: response.isBookmarked } : app
      );
      set({ applications: apps });
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));
