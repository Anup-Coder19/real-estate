import mongoose from 'mongoose';
import ApiError from '../utils/apiError.util.js';

// validate(schema) / validate(schema, 'query') - Joi schema, source = body | query | params
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message.replace(/"/g, '') }));
    return next(new ApiError(400, 'Validation failed', errors));
  }
  if (source === 'query') {
    // req.query can be a getter in some setups - mutate instead of reassigning
    Object.keys(req.query).forEach((k) => delete req.query[k]);
    Object.assign(req.query, value);
  } else {
    req[source] = value;
  }
  next();
};

// validateObjectId('id', 'listingId') - rejects malformed Mongo ids before hitting the DB
export const validateObjectId = (...params) => (req, _res, next) => {
  for (const p of params) {
    if (!mongoose.isValidObjectId(req.params[p])) {
      return next(new ApiError(400, `Invalid ${p}`));
    }
  }
  next();
};
