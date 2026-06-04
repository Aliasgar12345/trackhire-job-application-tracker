import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trackhire_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getErrorMessage = (error) => {
  const message = error?.response?.data?.message || error?.message || 'Something went wrong';
  const details = error?.response?.data?.errors;

  if (Array.isArray(details) && details.length) {
    return details[0].message || message;
  }

  return message;
};

export default api;
