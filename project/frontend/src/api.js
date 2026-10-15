import axios from 'axios';

// Set VITE_API_URL in a .env file at the frontend root to point at your
// deployed backend (e.g. https://your-app.onrender.com). Defaults to the
// local Flask dev server.
const API_URL = import.meta.env.VITE_API_URL || 'https://potholes-3.onrender.com';

export const api = axios.create({ baseURL: API_URL });

// Turns a "/uploads/xyz.jpg" path from the backend into a full URL the
// <img> tag can load. Leaves already-absolute URLs (e.g. seeded sample
// data pointing at external images) untouched.
export const assetUrl = (path) => {
  if (!path) return '';
  return /^https?:\/\//.test(path) ? path : `${API_URL}${path}`;
};

export async function detectPotholes(file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/api/detect', formData);
  return data;
}

export async function submitReport(fields) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formData.append(key, value);
  });
  const { data } = await api.post('/api/reports', formData);
  return data;
}

export async function fetchReports(status) {
  const { data } = await api.get('/api/reports', { params: status ? { status } : {} });
  return data;
}

export async function updateReportStatus(id, status) {
  const { data } = await api.patch(`/api/reports/${id}`, { status });
  return data;
}

export async function deleteReport(id) {
  const { data } = await api.delete(`/api/reports/${id}`);
  return data;
}

export async function fetchStats() {
  const { data } = await api.get('/api/stats');
  return data;
}
