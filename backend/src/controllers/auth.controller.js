import * as authService from '../services/auth.services.js';
import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import ApiError from '../utils/apiError.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';

const signToken = (u) => jwt.sign({ id: u._id, role: u.role }, envConfig.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, isAccountVerified: u.isAccountVerified });
const checkValidation = (req) => {
  const e = validationResult(req);
  if (!e.isEmpty()) throw new ApiError(400, 'Validation failed', e.array().map((x) => ({ field: x.path, message: x.msg })));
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
  sendSuccess(res, { message: 'Email verified', data: { token: signToken(user), user: publicUser(user) } });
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
  sendSuccess(res, { message: 'Logged in', data: { token: signToken(user), user: publicUser(user) } });
});

export const me = (req, res) => sendSuccess(res, { data: { user: publicUser(req.user) } });