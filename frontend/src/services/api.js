import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Log out if the token has expired
api.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

export const errorText = (e) => e.response?.data?.message || 'Cannot reach the server';
export default api;
