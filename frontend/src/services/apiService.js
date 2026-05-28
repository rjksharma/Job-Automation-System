/**
 * API Service
 * Centralized API communication with the backend
 */

const DEFAULT_API_URL = '/api';
const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '');

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  async parseResponse(response) {
    const rawBody = await response.text();
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = rawBody ? (isJson ? JSON.parse(rawBody) : rawBody) : null;

    if (!response.ok) {
      const message =
        (typeof data === 'object' && data?.error) ||
        (typeof data === 'string' && data.trim()) ||
        `Request failed with status ${response.status}`;

      throw new Error(message);
    }

    return data;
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
      return await this.parseResponse(response);
    } catch (error) {
      console.error('API Error:', error);

      if (error instanceof SyntaxError) {
        throw new Error('The API returned an invalid response.');
      }

      if (error instanceof TypeError) {
        throw new Error(
          'Unable to reach the API. Make sure the backend is running and the API proxy is configured correctly.'
        );
      }

      throw error;
    }
  }

  async upload(endpoint, fieldName, file) {
    const formData = new FormData();
    formData.append(fieldName, file);

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          ...(this.token && { Authorization: `Bearer ${this.token}` }),
        },
        body: formData,
      });

      return await this.parseResponse(response);
    } catch (error) {
      console.error('Upload Error:', error);

      if (error instanceof SyntaxError) {
        throw new Error('The API returned an invalid upload response.');
      }

      if (error instanceof TypeError) {
        throw new Error(
          'Unable to reach the API. Make sure the backend is running and the API proxy is configured correctly.'
        );
      }

      throw error;
    }
  }

  getAssetUrl(path) {
    if (!path) {
      return '';
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    if (path.startsWith('/uploads/')) {
      return `/api${path}`;
    }

    return path;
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
    return this.upload('/users/upload-photo', 'photo', file);
  }

  uploadCV(file) {
    return this.upload('/users/upload-cv', 'cv', file);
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
