import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';
import RefreshToken from '../models/refreshToken.model.js';
import User from '../models/user.model.js';
import ApiError from '../utils/apiError.util.js';

const ACCESS_TTL = '15m';
const USER_SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days, renewed while the user is active
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;     // 8 hours, never renewed
const COOKIE = 'refreshToken';

const cookieOptions = {
  httpOnly: true,                               // JavaScript cannot read it
  secure: envConfig.isProd,                     // HTTPS only in production
  sameSite: envConfig.isProd ? 'none' : 'lax',
  path: '/api/v1/auth',                         // sent only to the auth routes
};

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, envConfig.JWT_SECRET, { expiresIn: ACCESS_TTL });

// Creates a new refresh token and puts it in the cookie
export const startSession = async (res, user, keepExpiry) => {
  const isAdmin = user.role === 'admin';
  const expiresAt = keepExpiry ?? new Date(Date.now() + (isAdmin ? ADMIN_SESSION_MS : USER_SESSION_MS));
  const token = crypto.randomBytes(48).toString('hex');

  await RefreshToken.create({ user: user._id, tokenHash: hash(token), expiresAt });
  // admin gets a "session cookie" (no expiry date), which the browser drops when it closes
  res.cookie(COOKIE, token, isAdmin ? cookieOptions : { ...cookieOptions, expires: expiresAt });
};

// Every refresh token works only ONCE: delete it, then give a new one
export const rotateSession = async (req, res) => {
  const ended = new ApiError(401, 'Your session has ended. Please log in again.');
  const token = req.cookies?.[COOKIE];
  if (!token) throw ended;

  const saved = await RefreshToken.findOneAndDelete({ tokenHash: hash(token) });
  if (!saved || saved.expiresAt.getTime() <= Date.now()) throw ended;

  const user = await User.findById(saved.user).select('-password');
  if (!user || !user.isActive) throw ended;

  await startSession(res, user, user.role === 'admin' ? saved.expiresAt : undefined);
  return user;
};

export const endSession = async (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (token) await RefreshToken.deleteOne({ tokenHash: hash(token) });
  res.clearCookie(COOKIE, cookieOptions);
};

export const endAllSessions = (userId) => RefreshToken.deleteMany({ user: userId });
