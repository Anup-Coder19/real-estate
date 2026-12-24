import bcrypt from 'bcryptjs';
import UserModel from '../models/user.model.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { endAllSessions, startSession } from '../services/token.service.js';

const publicUser = (u) => ({
  id: u._id, _id: u._id, name: u.name, email: u.email,
  phone: u.phone, role: u.role, isAccountVerified: u.isAccountVerified,
});

export const getUserData = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: { user: publicUser(req.user) } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await UserModel.findByIdAndUpdate(req.user.id, req.body, { new: true, runValidators: true });
  sendSuccess(res, { message: 'Profile updated', data: { user: publicUser(user) } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (req.user.role === 'admin') throw new ApiError(403, 'Change the admin password in the server .env file');
  const user = await UserModel.findById(req.user.id); // protect() hides the password, so load it again here
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  await endAllSessions(user._id); // log out other devices...
  await startSession(res, user);  // ...but keep this one logged in
  sendSuccess(res, { message: 'Password changed' });
});