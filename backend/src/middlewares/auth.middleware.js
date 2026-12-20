import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';
import User from '../models/user.model.js';
import ApiError from '../utils/apiError.util.js';

const getUser = async (req) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  const { id } = jwt.verify(token, envConfig.JWT_SECRET);
  const user = await User.findById(id).select('-password');
  return user && user.isActive ? user : null;
};

export const protect = async (req, _res, next) => {
  try {
    const user = await getUser(req);
    if (!user) return next(new ApiError(401, 'Not authorized. Please log in.'));
    req.user = user; // has .id and .role
    next();
  } catch (err) { next(err); }
};

export const optionalAuth = async (req, _res, next) => {
  try { req.user = (await getUser(req)) || undefined; } catch { /* bad token = guest */ }
  next();
};