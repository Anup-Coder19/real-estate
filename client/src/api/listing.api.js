import api from './axios.js';

export const getById = (id) => api.get(`/listings/${id}`);
export const mine = (params) => api.get('/listings/mine', { params });
export const create = (body) => api.post('/listings', body);
export const update = (id, body) => api.put(`/listings/${id}`, body);
export const remove = (id) => api.delete(`/listings/${id}`);
export const submit = (id) => api.post(`/listings/${id}/submit`);
export const setAvailability = (id, availability) => api.patch(`/listings/${id}/availability`, { availability });

export const uploadImages = (id, files) => {
  const form = new FormData();
  [...files].forEach((f) => form.append('images', f));
  return api.post(`/listings/${id}/images`, form, { timeout: 60000 });
};
export const deleteImage = (id, publicId) => api.delete(`/listings/${id}/images`, { params: { publicId } });
