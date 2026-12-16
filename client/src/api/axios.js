import axios from 'axios';

export const TOKEN_KEY = 're_token';
export const getToken = () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY));

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Every call resolves to the backend envelope { success, message, data, meta }.
// Every failure becomes an Error with .message (readable), .status and .errors (field errors).
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const body = err.response?.data;
    const error = new Error(
      body?.message || (err.request ? 'Cannot reach the server. Check your internet and try again.' : err.message)
    );
    error.status = err.response?.status;
    error.errors = body?.errors;
    if (error.status === 401 && getToken()) window.dispatchEvent(new Event('auth:expired'));
    return Promise.reject(error);
  }
);

export default api;
