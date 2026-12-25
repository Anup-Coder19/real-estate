import ApiError from '../utils/apiError.util.js';

// Usage: router.post('/', protect, authorizeRoles('landlord', 'agent'), handler)
export const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Authentication required.'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  next();
};
