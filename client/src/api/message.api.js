import api from './axios.js';

export const start = (listingId, text) => api.post('/messages', { listingId, text });
export const conversations = () => api.get('/messages/conversations');
export const messages = (id, params) => api.get(`/messages/conversations/${id}`, { params });
export const send = (id, text) => api.post(`/messages/conversations/${id}`, { text });
