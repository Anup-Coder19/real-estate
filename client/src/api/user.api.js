import api from './axios.js';

export const updateProfile = (body) => api.patch('/users/me', body);
export const changePassword = (body) => api.put('/users/me/password', body);
