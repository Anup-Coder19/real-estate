import api from './axios.js';

export const create = (body) => api.post('/contact-requests', body);
export const list = (box = 'received') => api.get('/contact-requests', { params: { box } });
export const updateStatus = (id, status) => api.patch(`/contact-requests/${id}/status`, { status });
