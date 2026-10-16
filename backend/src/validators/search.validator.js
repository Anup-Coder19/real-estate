import Joi from 'joi';
import { LISTING_TYPES, CATEGORIES, AVAILABILITY, FURNISHING } from '../models/listing.model.js';

export const searchQuerySchema = Joi.object({
  q: Joi.string().trim().max(100),
  category: Joi.string().valid(...CATEGORIES),
  listingType: Joi.string().valid(...LISTING_TYPES),
  availability: Joi.string().valid(...AVAILABILITY).default('available'),

  province: Joi.string().trim().max(60),
  district: Joi.string().trim().max(60),
  municipality: Joi.string().trim().max(80),
  locality: Joi.string().trim().max(100),

  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  minArea: Joi.number().min(0), // in sq ft
  maxArea: Joi.number().min(0),
  bedrooms: Joi.number().integer().min(0), // "at least"
  bathrooms: Joi.number().integer().min(0),
  furnishing: Joi.string().valid(...FURNISHING),

  lat: Joi.number().min(-90).max(90),
  lng: Joi.number().min(-180).max(180),
  radiusKm: Joi.number().min(0.1).max(100).default(5),

  sort: Joi.string().valid('newest', 'price_asc', 'price_desc', 'popular').default('newest'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(12),
}).and('lat', 'lng');
