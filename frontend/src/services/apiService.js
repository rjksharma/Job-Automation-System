/**
 * API Service
 * Centralized API communication with the backend
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getAuthHeader() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  async request(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authentication
  register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  verifyToken() {
    return this.request('/auth/verify', {
      method: 'GET',
    });
  }

  // User Profile
  getUserProfile() {
    return this.request('/users/profile', {
      method: 'GET',
    });
  }

  updateUserProfile(profileData) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  uploadPhoto(file) {
    const formData = new FormData();
    formData.append('photo', file);
    return fetch(`${API_URL}/users/upload-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}` },
      body: formData,
    }).then((res) => res.json());
  }

  uploadCV(file) {
    const formData = new FormData();
    formData.append('cv', file);
    return fetch(`${API_URL}/users/upload-cv`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}` },
      body: formData,
    }).then((res) => res.json());
  }

  updateJobPreferences(preferences) {
    return this.request('/users/preferences', {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  }

  addSkill(skillData) {
    return this.request('/users/skills', {
      method: 'POST',
      body: JSON.stringify(skillData),
    });
  }

  // Jobs
  searchJobs(filters) {
    const params = new URLSearchParams(filters);
    return this.request(`/jobs/search?${params}`, {
      method: 'GET',
    });
  }

  getJobDetails(jobId) {
    return this.request(`/jobs/${jobId}`, {
      method: 'GET',
    });
  }

  startJobScraping(sources, criteria) {
    return this.request('/jobs/scrape', {
      method: 'POST',
      body: JSON.stringify({ sources, criteria }),
    });
  }

  saveJob(jobId) {
    return this.request('/jobs/save', {
      method: 'POST',
      body: JSON.stringify({ jobId }),
    });
  }

  // Applications
  getApplications(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/applications?${params}`, {
      method: 'GET',
    });
  }

  getApplicationDetails(applicationId) {
    return this.request(`/applications/${applicationId}`, {
      method: 'GET',
    });
  }

  applyForJob(jobId, coverLetter = '') {
    return this.request('/applications/apply', {
      method: 'POST',
      body: JSON.stringify({ jobId, coverLetter }),
    });
  }

  autoApplyJobs(jobIds) {
    return this.request('/applications/auto-apply', {
      method: 'POST',
      body: JSON.stringify({ jobIds }),
    });
  }

  updateApplicationStatus(applicationId, status) {
    return this.request(`/applications/${applicationId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  getApplicationStats() {
    return this.request('/applications/stats', {
      method: 'GET',
    });
  }

  bookmarkApplication(applicationId) {
    return this.request(`/applications/${applicationId}/bookmark`, {
      method: 'PUT',
    });
  }
}

export default new ApiService();
