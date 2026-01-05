import axios from 'axios';

// Base URL API
const API_BASE_URL = 'http://localhost:7000/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor untuk menambahkan token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor untuk handle error
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ====== AUTH ENDPOINTS ======
export const authAPI = {
  register: (data) => apiClient.post('/register', data),
  login: (data) => apiClient.post('/login', data),
  logout: () => apiClient.post('/logout'),
  getMe: () => apiClient.get('/me'),
};

// ====== EXPERT SYSTEMS ENDPOINTS ======
export const expertSystemAPI = {
  getAll: () => apiClient.get('/expert-systems'),
  getById: (id) => apiClient.get(`/expert-systems/${id}`),
  create: (data) => apiClient.post('/expert-systems', data),
  update: (id, data) => apiClient.put(`/expert-systems/${id}`, data),
  delete: (id) => apiClient.delete(`/expert-systems/${id}`),
  getStats: () => apiClient.get('/expert-systems/stats/dashboard'),
};

// ====== DISEASES ENDPOINTS ======
export const diseaseAPI = {
  getAll: (systemId) => apiClient.get(`/expert-systems/${systemId}/diseases`),
  create: (systemId, data) => apiClient.post(`/expert-systems/${systemId}/diseases`, data),
  update: (systemId, id, data) => apiClient.put(`/expert-systems/${systemId}/diseases/${id}`, data),
  delete: (systemId, id) => apiClient.delete(`/expert-systems/${systemId}/diseases/${id}`),
};

// ====== SYMPTOMS ENDPOINTS ======
export const symptomAPI = {
  getAll: (systemId) => apiClient.get(`/expert-systems/${systemId}/symptoms`),
  create: (systemId, data) => apiClient.post(`/expert-systems/${systemId}/symptoms`, data),
  update: (systemId, id, data) => apiClient.put(`/expert-systems/${systemId}/symptoms/${id}`, data),
  delete: (systemId, id) => apiClient.delete(`/expert-systems/${systemId}/symptoms/${id}`),
};

// ====== RULES ENDPOINTS ======
export const ruleAPI = {
  getAll: (systemId) => apiClient.get(`/expert-systems/${systemId}/rules`),
  create: (systemId, data) => apiClient.post(`/expert-systems/${systemId}/rules`, data),
  update: (systemId, id, data) => apiClient.put(`/expert-systems/${systemId}/rules/${id}`, data),
  delete: (systemId, id) => apiClient.delete(`/expert-systems/${systemId}/rules/${id}`),
};

// ====== CONFIDENCE SCALES ENDPOINTS ======
export const confidenceScaleAPI = {
  getAll: (systemId) => apiClient.get(`/expert-systems/${systemId}/confidence-scales`),
  bulkUpsert: (systemId, scales) => apiClient.post(`/expert-systems/${systemId}/confidence-scales/bulk`, { scales }),
};

// ====== CONSULTATION ENDPOINTS ======
export const consultationAPI = {
  diagnose: (systemId, symptoms) => apiClient.post(`/expert-systems/${systemId}/diagnose`, { symptoms }),
  getAll: () => apiClient.get('/consultations'),
  getById: (id) => apiClient.get(`/consultations/${id}`),
  getHistory: (systemId) => apiClient.get(`/expert-systems/${systemId}/consultations/history`),
};

export default apiClient;