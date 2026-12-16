import api from './axios.js';

export const list = (params) => api.get('/favorites', { params });
export const add = (listingId) => api.post(`/favorites/${listingId}`);
export const remove = (listingId) => api.delete(`/favorites/${listingId}`);
