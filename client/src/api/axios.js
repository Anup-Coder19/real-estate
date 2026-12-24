import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// The access token lives only in memory. The refresh token is in an httpOnly cookie.
let accessToken = null;
export const getToken = () => accessToken;
export const setToken = (token) => { accessToken = token; };
window.localStorage.removeItem('re_token'); // clean up the old 7-day token

const api = axios.create({ baseURL, timeout: 20000, withCredentials: true });

const callRefresh = () =>
  axios
    .post(`${baseURL}/auth/refresh`, null, { withCredentials: true, timeout: 20000 })
    .then((res) => {
      accessToken = res.data.data.token;
      return res.data.data; // { token, user }
    })
    .catch((err) => {
      if (err.response?.status === 401 && accessToken) {
        accessToken = null;
        window.dispatchEvent(new Event('auth:expired'));
      }
      throw err;
    });

// Only one refresh at a time, even across tabs (each refresh token works once)
let refreshing = null;
export const refreshSession = () => {
  if (!refreshing) {
    const run = navigator.locks ? navigator.locks.request('refresh-token', callRefresh) : callRefresh();
    refreshing = run.finally(() => { refreshing = null; });
  }
  return refreshing;
};

const expiresSoon = (token) => {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp * 1000 - Date.now() < 30000;
  } catch {
    return true;
  }
};

// A token that is still valid, refreshing first if needed
export const freshToken = async () => {
  if (accessToken && expiresSoon(accessToken)) await refreshSession().catch(() => {});
  return accessToken;
};

api.interceptors.request.use(async (config) => {
  const token = config.url.startsWith('/auth/') ? accessToken : await freshToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Every call resolves to the backend envelope { success, message, data, meta }.
// Every failure becomes an Error with .message (readable), .status and .errors (field errors).
api.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    const { config, response } = err;

    // access token rejected: get a new one and repeat the request once
    if (response?.status === 401 && accessToken && !config._retried && !config.url.startsWith('/auth/')) {
      config._retried = true;
      const renewed = await refreshSession().then(() => true, () => false);
      if (renewed) return api(config);
    }

    const body = response?.data;
    const error = new Error(
      body?.message || (err.request ? 'Cannot reach the server. Check your internet and try again.' : err.message)
    );
    error.status = response?.status;
    error.errors = body?.errors;
    return Promise.reject(error);
  }
);

export default api;
