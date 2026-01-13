import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const auth = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),
  me: () => client.get('/auth/me'),
};

export const ideas = {
  list: () => client.get('/ideas'),
  get: (id) => client.get(`/ideas/${id}`),
  create: (data) => client.post('/ideas', data),
  update: (id, data) => client.put(`/ideas/${id}`, data),
  delete: (id) => client.delete(`/ideas/${id}`),
  getPdf: (id) => client.get(`/ideas/${id}/pdf`, { responseType: 'blob' }),
};

export const questions = {
  list: () => client.get('/questions'),
};

export const responses = {
  create: (ideaId, data) => client.post(`/ideas/${ideaId}/responses`, data),
  bulkCreate: (ideaId, data) => client.post(`/ideas/${ideaId}/responses/bulk`, { responses: data }),
};

export default client;
