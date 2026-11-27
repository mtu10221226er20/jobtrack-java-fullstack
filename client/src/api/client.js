/**
 * Thin fetch wrapper around the JobTrack REST API.
 * Adds the JWT bearer token, normalises API errors and exposes typed helpers.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'jobtrack.token';

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    /* storage can be unavailable in private mode; the in-memory session still works */
  }
}

async function request(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const token = auth ? getToken() : null;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError('Cannot reach the JobTrack API. Is the Spring Boot server running?', 0);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      payload?.message ||
      (response.status === 401
        ? 'Your session has expired. Please sign in again.'
        : 'Something went wrong. Please try again.');
    throw new ApiError(message, response.status, payload?.fieldErrors || {});
  }

  return payload;
}

const query = (params) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, value);
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

export const api = {
  /* ---------- auth ---------- */
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/me', { method: 'PUT', body: payload }),

  /* ---------- public ---------- */
  stats: (signal) => request('/api/public/stats', { auth: false, signal }),
  health: () => request('/api/public/health', { auth: false }),

  /* ---------- jobs ---------- */
  jobs: (params, signal) => request(`/api/jobs${query(params)}`, { auth: false, signal }),
  job: (id, signal) => request(`/api/jobs/${id}`, { signal }),
  categories: (signal) => request('/api/jobs/categories', { auth: false, signal }),

  /* ---------- seeker ---------- */
  seekerDashboard: (signal) => request('/api/seeker/dashboard', { signal }),
  myApplications: (signal) => request('/api/seeker/applications', { signal }),
  applicationForJob: (jobId, signal) => request(`/api/seeker/applications/job/${jobId}`, { signal }),
  apply: (jobId, payload) =>
    request(`/api/seeker/jobs/${jobId}/applications`, { method: 'POST', body: payload }),
  withdraw: (applicationId) => request(`/api/seeker/applications/${applicationId}`, { method: 'DELETE' }),
  savedJobs: (signal) => request('/api/seeker/saved-jobs', { signal }),
  saveJob: (jobId) => request(`/api/seeker/saved-jobs/${jobId}`, { method: 'POST' }),
  unsaveJob: (jobId) => request(`/api/seeker/saved-jobs/${jobId}`, { method: 'DELETE' }),
  recommended: (signal) => request('/api/seeker/recommended', { signal }),

  /* ---------- recruiter ---------- */
  recruiterDashboard: (signal) => request('/api/recruiter/dashboard', { signal }),
  recruiterJobs: (signal) => request('/api/recruiter/jobs', { signal }),
  createJob: (payload) => request('/api/recruiter/jobs', { method: 'POST', body: payload }),
  updateJob: (id, payload) => request(`/api/recruiter/jobs/${id}`, { method: 'PUT', body: payload }),
  changeJobStatus: (id, status) =>
    request(`/api/recruiter/jobs/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteJob: (id) => request(`/api/recruiter/jobs/${id}`, { method: 'DELETE' }),
  jobApplicants: (jobId, signal) => request(`/api/recruiter/jobs/${jobId}/applications`, { signal }),
  recruiterApplications: (signal) => request('/api/recruiter/applications', { signal }),
  updateApplicationStatus: (applicationId, status) =>
    request(`/api/recruiter/applications/${applicationId}/status`, { method: 'PATCH', body: { status } })
};
