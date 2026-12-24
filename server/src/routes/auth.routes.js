import express from 'express';
import {
  registerValidator, loginValidator, verifySignupValidator, emailOnlyValidator, resetPasswordValidator,
} from '../validators/auth.validator.js';
import {
  register, login, me, verifySignup, resendSignupOtp, forgotPassword, resetPassword,
} from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authLimiter } from '../middlewares/rateLimiter.middleware.js';

const authRouter = express.Router();

// Public
authRouter.post('/register', authLimiter, registerValidator, register);
authRouter.post('/verify-signup', authLimiter, verifySignupValidator, verifySignup);
authRouter.post('/resend-signup-otp', authLimiter, emailOnlyValidator, resendSignupOtp);
authRouter.post('/login', authLimiter, loginValidator, login);
authRouter.post('/forgot-password', authLimiter, emailOnlyValidator, forgotPassword);
authRouter.post('/reset-password', authLimiter, resetPasswordValidator, resetPassword);

// Logged-in only
authRouter.get('/me', protect, me);

export default authRouter;