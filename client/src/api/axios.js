import axios from 'axios';

// Create an Axios instance using the backend API URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Attach the saved authentication token to outgoing requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Return a readable error message from API responses.
export const errMsg = (e) =>
  e.response?.data?.message || 'Something went wrong';

export default api;
