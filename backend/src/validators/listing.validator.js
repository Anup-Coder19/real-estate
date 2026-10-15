import Joi from 'joi';
import { LISTING_TYPES, CATEGORIES, AVAILABILITY, FURNISHING, LAND_TYPES, AREA_UNITS, FACING } from '../models/listing.model.js';
import { validate } from '../middlewares/validate.middleware.js';
import ApiError from '../utils/apiError.util.js';

const int = (min = 0, max = 50) => Joi.number().integer().min(min).max(max);

const areaSchema = Joi.object({
  value: Joi.number().positive().required(),
  unit: Joi.string().valid(...AREA_UNITS).required(),
});

const locationSchema = (requireCore) => {
  const req = (s) => (requireCore ? s.required() : s);
  return Joi.object({
    province: Joi.string().trim().max(60),
    district: req(Joi.string().trim().max(60)),
    municipality: req(Joi.string().trim().max(80)),
    ward: int(1, 35),
    locality: Joi.string().trim().max(100),
    address: Joi.string().trim().max(200),
    latitude: Joi.number().min(-90).max(90),
    longitude: Joi.number().min(-180).max(180),
  }).and('latitude', 'longitude');
};

// Fields shared by every property type. partial = true -> everything optional (updates).
const commonFields = (partial) => {
  const r = (s) => (partial ? s : s.required());
  return {
    title: r(Joi.string().trim().min(10).max(120)),
    description: r(Joi.string().trim().min(20).max(5000)),
    listingType: r(Joi.string().valid(...LISTING_TYPES)),
    price: r(Joi.number().min(0)),
    priceNegotiable: Joi.boolean(),
    rentPeriod: Joi.string().valid('month', 'year'),
    location: r(locationSchema(!partial)),
    amenities: Joi.array().items(Joi.string().trim().max(50)).max(30),
  };
};

// Mirrors roomListing / flatListing / houseListing / plotListing models
const typeFields = {
  room: {
    area: areaSchema,
    furnishing: Joi.string().valid(...FURNISHING),
    attachedBathroom: Joi.boolean(),
    preferredTenant: Joi.string().valid('family', 'student', 'professional', 'any'),
    floor: int(0, 200),
    parking: Joi.boolean(),
  },
  flat: {
    area: areaSchema.required(),
    bedrooms: int().required(),
    bathrooms: int().required(),
    floor: int(0, 200),
    totalFloors: int(0, 200),
    furnishing: Joi.string().valid(...FURNISHING),
    parking: Joi.boolean(),
    facing: Joi.string().valid(...FACING),
    builtYear: int(1900, 2100),
  },
  house: {
    area: areaSchema.required(),
    bedrooms: int().required(),
    bathrooms: int().required(),
    floors: int(1, 50),
    furnishing: Joi.string().valid(...FURNISHING),
    parking: Joi.boolean(),
    facing: Joi.string().valid(...FACING),
    roadWidthFt: Joi.number().min(0),
    builtYear: int(1900, 2100),
  },
  plot: {
    area: areaSchema.required(),
    landType: Joi.string().valid(...LAND_TYPES).required(),
    roadWidthFt: Joi.number().min(0),
    facing: Joi.string().valid(...FACING),
    cornerPlot: Joi.boolean(),
    boundaryWall: Joi.boolean(),
  },
};

// One create-schema per category
export const createSchemas = Object.fromEntries(
  CATEGORIES.map((c) => [c, Joi.object({ category: Joi.string().valid(c).required(), ...commonFields(false), ...typeFields[c] })])
);

// Picks the right schema from req.body.category, then runs the normal validate middleware.
export const validateCreateListing = (req, res, next) => {
  const schema = createSchemas[req.body?.category];
  if (!schema) {
    return next(new ApiError(400, 'Validation failed', [
      { field: 'category', message: `category must be one of [${CATEGORIES.join(', ')}]` },
    ]));
  }
  return validate(schema)(req, res, next);
};

// Updates: every type-specific field optional. `category` is NOT updatable (stripped).
const allTypeFieldsOptional = Object.assign(
  {},
  ...Object.values(typeFields).map((f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.optional()])))
);
export const updateListingSchema = Joi.object({ ...commonFields(true), ...allTypeFieldsOptional }).min(1);

export const availabilitySchema = Joi.object({
  availability: Joi.string().valid(...AVAILABILITY).required(),
});

export const rejectListingSchema = Joi.object({
  reason: Joi.string().trim().min(5).max(500).required(),
});

export const myListingsQuerySchema = Joi.object({
  status: Joi.string().valid('draft', 'pending', 'verified', 'rejected'),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});
