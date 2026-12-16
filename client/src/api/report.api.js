import api from './axios.js';

export const create = (body) => api.post('/reports', body);
