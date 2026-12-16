import api from './axios.js';

export const request = (body) => api.post('/visits', body);
export const mine = () => api.get('/visits');
export const updateStatus = (id, status) => api.patch(`/visits/${id}/status`, { status });
