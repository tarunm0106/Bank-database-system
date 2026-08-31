// src/services/api.js - Axios API Service Layer
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Create Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Customer API ──
export const customerAPI = {
  getAll:   ()         => api.get('/customers'),
  getById:  (id)       => api.get(`/customers/${id}`),
  create:   (data)     => api.post('/customers', data),
  update:   (id, data) => api.put(`/customers/${id}`, data),
  remove:   (id)       => api.delete(`/customers/${id}`),
};

// ── Account API ──
export const accountAPI = {
  getAll:   ()         => api.get('/accounts'),
  getById:  (id)       => api.get(`/accounts/${id}`),
  create:   (data)     => api.post('/accounts', data),
  update:   (id, data) => api.put(`/accounts/${id}`, data),
  remove:   (id)       => api.delete(`/accounts/${id}`),
};

// ── Transaction API ──
export const transactionAPI = {
  getAll:   ()         => api.get('/transactions'),
  getById:  (id)       => api.get(`/transactions/${id}`),
  create:   (data)     => api.post('/transactions', data),
  update:   (id, data) => api.put(`/transactions/${id}`, data),
  remove:   (id)       => api.delete(`/transactions/${id}`),
};

export default api;
