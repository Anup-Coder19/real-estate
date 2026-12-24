import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80),
  phone: Joi.string().trim().pattern(/^(\+977)?[0-9\-\s]{7,15}$/),
}).min(1);

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(72).required(),
});

export const adminUsersQuerySchema = Joi.object({
  role: Joi.string().valid('seeker', 'landlord', 'agent', 'admin'),
  q: Joi.string().trim().max(60),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});
