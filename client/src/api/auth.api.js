import api from './axios.js';

export const register = (body) => api.post('/auth/register', body);
export const login = (body) => api.post('/auth/login', body);
export const me = () => api.get('/auth/me');
export const verifySignup = (body) => api.post('/auth/verify-signup', body);
export const resendSignupOtp = (body) => api.post('/auth/resend-signup-otp', body);
export const forgotPassword = (body) => api.post('/auth/forgot-password', body);
export const resetPassword = (body) => api.post('/auth/reset-password', body);
export const verifyTwoFactor = (body) => api.post('/auth/verify-2fa', body);
export const logout = () => api.post('/auth/logout');
