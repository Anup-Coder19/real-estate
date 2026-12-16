import api from './axios.js';

// params: q, category, listingType, district, municipality, minPrice, maxPrice, bedrooms, sort, page, limit ...
export const search = (params) => api.get('/search', { params });
