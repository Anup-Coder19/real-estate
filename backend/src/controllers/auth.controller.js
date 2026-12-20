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
  sendCreated(res, { message: 'Account created', data: { token: signToken(user), user: publicUser(user) } });
});

export const login = asyncHandler(async (req, res) => {
  checkValidation(req);
  const user = await authService.loginUser(req.body);
  sendSuccess(res, { message: 'Logged in', data: { token: signToken(user), user: publicUser(user) } });
});

export const me = (req, res) => sendSuccess(res, { data: { user: publicUser(req.user) } });


//Controller to send Verification OTP to user's email
export const sendVerifyOtp = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ succcess: false, message: errors.array() });
  }
  try {
    await authService.VerifyOtp(req.user.id);
    res.json({ success: true, message: "Verification OTP sent on Email" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//Verify the Email using OTP
export const verifyEmail = async (req, res) => {
  const { otp } = req.body;
  const userId = req.user.id;

  try {
    const result = await authService.verifyEmailService(userId, otp);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//To check whether any user is loggedin or not
export const isAuthenticated = async (req, res) => {
  try {
    return res.json({ success: true, message: "User is already loggined " });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Send Password reset OTP
export const resetOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const result = await authService.sendResetOtp(email);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Reset user Password
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const result = await authService.resetPasswordService(email, otp, newPassword);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};
