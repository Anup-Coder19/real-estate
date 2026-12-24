import Joi from 'joi';
import { REPORT_REASONS } from '../models/report.model.js';

const objectId = Joi.string().hex().length(24);

export const contactRequestSchema = Joi.object({
  listingId: objectId.required(),
  type: Joi.string().valid('inquiry', 'call_back').default('inquiry'),
  name: Joi.string().trim().min(2).max(80).required(),
  phone: Joi.string().trim().pattern(/^(\+977)?[0-9\-\s]{7,15}$/).required(),
  email: Joi.string().trim().email(),
  message: Joi.string().trim().max(1000),
});

export const contactStatusSchema = Joi.object({
  status: Joi.string().valid('contacted', 'closed').required(),
});

export const scheduleVisitSchema = Joi.object({
  listingId: objectId.required(),
  preferredDate: Joi.date().greater('now').required(),
  preferredTime: Joi.string().trim().max(30),
  note: Joi.string().trim().max(500),
});

export const visitStatusSchema = Joi.object({
  status: Joi.string().valid('confirmed', 'declined', 'cancelled', 'completed').required(),
});

export const startConversationSchema = Joi.object({
  listingId: objectId.required(),
  text: Joi.string().trim().min(1).max(2000).required(),
});

export const sendMessageSchema = Joi.object({
  text: Joi.string().trim().min(1).max(2000).required(),
});

export const reportSchema = Joi.object({
  listingId: objectId.required(),
  reason: Joi.string().valid(...REPORT_REASONS).required(),
  description: Joi.string().trim().max(1000),
});

export const resolveReportSchema = Joi.object({
  status: Joi.string().valid('resolved', 'dismissed').required(),
  resolutionNote: Joi.string().trim().max(500),
});

export const userStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

export const reportsQuerySchema = Joi.object({
  status: Joi.string().valid('open', 'resolved', 'dismissed'),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});
