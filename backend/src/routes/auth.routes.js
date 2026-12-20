import express from 'express';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import {
  register,
  login,
  me,
  sendVerifyOtp,
  verifyEmail,
  isAuthenticated,
  resetOtp,
  resetPassword,
} from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authLimiter } from '../middlewares/rateLimiter.middleware.js';

const authRouter = express.Router();

// Public
authRouter.post('/register', authLimiter, registerValidator, register);
authRouter.post('/login', authLimiter, loginValidator, login);
authRouter.post('/resetOtp', authLimiter, resetOtp);
authRouter.post('/resetPassword', authLimiter, resetPassword);

// Logged-in only (needs "Authorization: Bearer <token>")
authRouter.get('/me', protect, me);
authRouter.post('/verifyOtp', protect, sendVerifyOtp);
authRouter.post('/verifyAccount', protect, verifyEmail);
authRouter.post('/isAuth', protect, isAuthenticated);

export default authRouter;