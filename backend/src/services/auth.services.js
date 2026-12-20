import bcrypt from 'bcryptjs';
import transporter from '../config/nodemailer.config.js';
import UserModel from '../models/user.model.js';
import { envConfig } from '../config/env.config.js';
import ApiError from '../utils/apiError.util.js';

export const registerUser = async ({ name, email, password, phone, role }) => {
  if (await UserModel.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');
  const safeRole = ['seeker', 'landlord', 'agent'].includes(role) ? role : 'seeker'; // never trust 'admin' from the client
  const user = await UserModel.create({ name, email, phone, role: safeRole, password: await bcrypt.hash(password, 10) });
  transporter.sendMail({
    from: envConfig.SMTP_EMAIL, to: email, subject: 'Welcome to Basobas Nepal',
    text: `Your account was created with ${email}.`
  }).catch(() => { }); // don't block signup if SMTP isn't set up
  return user;
};

export const loginUser = async ({ email, password }) => {
  const user = await UserModel.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  user.lastLoginAt = new Date();
  await user.save();
  return user;
};

//Service to send Verification OTP to user's email
export const VerifyOtp = async (userId) => {
  const user = await UserModel.findById(userId);

  if (!user) {
    throw new Error('User Not Found');
  }

  if (user.isAccountVerified) {
    throw new Error('Account is already verified');
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));

  user.verifyOtp = otp;
  user.verifyOtpExpiredAt = Date.now() + 24 * 60 * 60 * 1000;

  await user.save();

  const mailOption = {
    from: envConfig.SMTP_EMAIL,
    to: user.email,
    subject: 'Account verification OTP',
    text: `Your OTP is ${otp}. Verify your account using this OTP.`,

  };

  await transporter.sendMail(mailOption);

  return true;
}

//Verify the Email using OTP
export const verifyEmailService = async (userId, otp) => {
  if (!userId || !otp) {
    throw new Error("Missing Details");
  }

  const user = await UserModel.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  if (user.verifyOtp === "" || user.verifyOtp !== otp) {
    throw new Error("Invalid OTP");
  }

  if (user.verifyOtpExpiredAt < Date.now()) {
    throw new Error("OTP is already Expired");
  }

  user.isAccountVerified = true;
  user.verifyOtp = "";
  user.verifyOtpExpiredAt = 0;

  await user.save();

  return { success: true, message: "Email verified successfully" };
};

//Send Password reset OTP
export const sendResetOtp = async (email) => {
  if (!email) {
    throw new Error("Email is required");
  }

  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new Error("User Not Found");
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));

  user.resetOtp = otp;
  user.resetOtpExpiredAt = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save();

  const mailOption = {
    from: envConfig.SMTP_EMAIL,
    to: user.email,
    subject: 'Password Reset OTP',
    text: `Your OTP for resetting your password is ${otp}. Use this OTP to proceed wiith resetting your password `,
  };

  await transporter.sendMail(mailOption);

  return { success: true, message: "OTP sent to your email" };
};

//Reset user Password
export const resetPasswordService = async (email, otp, newPassword) => {
  if (!email || !otp || !newPassword) {
    throw new Error("Email, OTP, and newPassword are required");
  }

  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }

  if (user.resetOtp === "" || user.resetOtp !== otp) {
    throw new Error("Invalid OTP");
  }

  if (user.resetOtpExpiredAt < Date.now()) {
    throw new Error("OTP is already Expired");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  user.resetOtp = "";
  user.resetOtpExpiredAt = 0;

  await user.save();

  return { success: true, message: "Password has been reset successfully" };
};