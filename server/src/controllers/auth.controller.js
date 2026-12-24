import * as authService from '../services/auth.services.js';
import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';
import User from '../models/user.model.js';
import { issueOtp, verifyOtp } from '../services/otp.service.js';
import { signAccessToken, startSession, rotateSession, endSession } from '../services/token.service.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import ApiError from '../utils/apiError.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';

// A separate secret, so the 2FA challenge can never be used as a login token
const CHALLENGE_SECRET = `${envConfig.JWT_SECRET}:2fa`;
const publicUser = (u) => ({ id: u._id, _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, isAccountVerified: u.isAccountVerified });
const checkValidation = (req) => {
  const e = validationResult(req);
  if (!e.isEmpty()) throw new ApiError(400, 'Validation failed', e.array().map((x) => ({ field: x.path, message: x.msg })));
};

// Logs the user in: refresh token goes in a cookie, access token in the response
const sendLogin = async (res, user, message) => {
  await startSession(res, user);
  sendSuccess(res, { message, data: { token: signAccessToken(user), user: publicUser(user) } });
};

export const register = asyncHandler(async (req, res) => {
  checkValidation(req);
  const user = await authService.registerUser(req.body);
  // no token yet: the account only works after the email code is entered
  sendCreated(res, {
    message: 'We sent a 6-digit code to your email. It expires in 5 minutes.',
    data: { email: user.email, expiresInSeconds: 300 },
  });
});

export const verifySignup = asyncHandler(async (req, res) => {
  checkValidation(req);
  const user = await authService.verifySignupOtp(req.body);
  await sendLogin(res, user, 'Email verified');
});

export const resendSignupOtp = asyncHandler(async (req, res) => {
  checkValidation(req);
  await authService.resendSignupOtp(req.body);
  sendSuccess(res, { message: 'If this account is waiting for verification, a new code has been sent.' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  checkValidation(req);
  await authService.forgotPassword(req.body);
  sendSuccess(res, { message: 'If that email is registered, a reset code has been sent. It expires in 5 minutes.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  checkValidation(req);
  await authService.resetPassword(req.body);
  sendSuccess(res, { message: 'Password changed. You can log in now.' });
});

export const login = asyncHandler(async (req, res) => {
  checkValidation(req);
  const user = await authService.loginUser(req.body);
  if (user.role !== 'admin') return sendLogin(res, user, 'Logged in');

  // Admin: the password alone is not enough, email a code every time
  try {
    await issueOtp({ email: user.email, purpose: 'admin2fa', name: user.name });
  } catch (err) {
    // a code was sent less than 60 seconds ago: that one still works
    if (!err.message.startsWith('Please wait')) throw err;
  }
  const challenge = jwt.sign({ id: user._id }, CHALLENGE_SECRET, { expiresIn: '5m' });
  sendSuccess(res, { message: 'We emailed you a 6-digit code', data: { twoFactorRequired: true, challenge } });
});

export const verifyTwoFactor = asyncHandler(async (req, res) => {
  checkValidation(req);
  const expired = new ApiError(400, 'Your login expired. Please enter your password again.');
  let id;
  try {
    ({ id } = jwt.verify(req.body.challenge, CHALLENGE_SECRET));
  } catch {
    throw expired;
  }
  const user = await User.findById(id);
  if (!user || !user.isActive || user.role !== 'admin') throw expired;

  await verifyOtp({ email: user.email, purpose: 'admin2fa', code: req.body.otp });
  await sendLogin(res, user, 'Logged in');
});

export const refresh = asyncHandler(async (req, res) => {
  const user = await rotateSession(req, res);
  sendSuccess(res, { data: { token: signAccessToken(user), user: publicUser(user) } });
});

export const logout = asyncHandler(async (req, res) => {
  await endSession(req, res);
  sendSuccess(res, { message: 'Logged out' });
});

export const me = (req, res) => sendSuccess(res, { data: { user: publicUser(req.user) } });
