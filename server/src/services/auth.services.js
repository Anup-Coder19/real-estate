import bcrypt from 'bcryptjs';
import UserModel from '../models/user.model.js';
import ApiError from '../utils/apiError.util.js';
import { issueOtp, verifyOtp } from './otp.service.js';
import { endAllSessions } from './token.service.js';

const SAFE_ROLES = ['seeker', 'landlord', 'agent']; // never trust 'admin' from the client
export const normalizeEmail = (email) => String(email).trim().toLowerCase();

export const registerUser = async ({ name, email, password, phone, role }) => {
  email = normalizeEmail(email);
  const safeRole = SAFE_ROLES.includes(role) ? role : 'seeker';
  const hashed = await bcrypt.hash(password, 10);

  let user = await UserModel.findOne({ email });
  if (user?.isAccountVerified) throw new ApiError(409, 'An account with this email already exists');

  if (user) {
    // started sign-up before but never verified: let them restart with the new details
    Object.assign(user, { name, phone, role: safeRole, password: hashed });
    await user.save();
  } else {
    user = await UserModel.create({ name, email, phone, role: safeRole, password: hashed });
  }

  await issueOtp({ email, purpose: 'signup', name });
  return user;
};

export const verifySignupOtp = async ({ email, otp }) => {
  email = normalizeEmail(email);
  await verifyOtp({ email, purpose: 'signup', code: otp });

  const user = await UserModel.findOne({ email });
  if (!user) throw new ApiError(404, 'Account not found. Please sign up again.');
  user.isAccountVerified = true;
  await user.save();
  return user;
};

export const resendSignupOtp = async ({ email }) => {
  email = normalizeEmail(email);
  const user = await UserModel.findOne({ email });
  if (!user || user.isAccountVerified) return; // same answer either way
  await issueOtp({ email, purpose: 'signup', name: user.name });
};

// Login never asks for an OTP. It only refuses accounts that never finished sign-up.
export const loginUser = async ({ email, password }) => {
  email = normalizeEmail(email);
  const user = await UserModel.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  if (!user.isAccountVerified) {
    throw new ApiError(403, 'Please verify your email first. We can send you a new code.', [
      { field: 'email', code: 'EMAIL_NOT_VERIFIED' },
    ]);
  }
  user.lastLoginAt = new Date();
  await user.save();
  return user;
};

export const forgotPassword = async ({ email }) => {
  email = normalizeEmail(email);
  const user = await UserModel.findOne({ email });
  // the admin password lives in .env, so it cannot be reset by email
  if (!user || !user.isActive || user.role === 'admin') return; // identical response either way
  try {
    await issueOtp({ email, purpose: 'reset', name: user.name });
  } catch (err) {
    if (err.statusCode === 429) return; // cooldown/lock: do not reveal the account exists
    throw err;
  }
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  email = normalizeEmail(email);
  await verifyOtp({ email, purpose: 'reset', code: otp });

  const user = await UserModel.findOne({ email });
  if (!user || user.role === 'admin') throw new ApiError(400, 'This code has expired. Please request a new one.');
  user.password = await bcrypt.hash(newPassword, 10);
  user.isAccountVerified = true; // they proved they own the mailbox
  await user.save();
  await endAllSessions(user._id); // log out every device
};