import api from './axios.js';

export const listings = (params) => api.get('/admin/listings', { params }); // ?status=pending|verified|rejected
export const approve = (id) => api.patch(`/admin/listings/${id}/approve`);
export const reject = (id, reason) => api.patch(`/admin/listings/${id}/reject`, { reason });
export const users = (params) => api.get('/admin/users', { params });
export const setUserStatus = (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive });
export const reports = (params) => api.get('/admin/reports', { params });
export const resolveReport = (id, body) => api.patch(`/admin/reports/${id}`, body);
