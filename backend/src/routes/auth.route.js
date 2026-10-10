import express from 'express';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { login, logout, register, sendVerifyOtp, isAuthenticated, resetOtp, resetPassword, verifyEmail } from '../controllers/auth.controller.js';
import userAuthMiddleware from '../middlewares/auth.middleware.js';


const authRouter = express.Router();

//All the routes for the Authentication
authRouter.post('/register', registerValidator, register);
authRouter.post('/login', loginValidator, login);
authRouter.post('/logout', logout);
authRouter.post('/verifyOtp', userAuthMiddleware, sendVerifyOtp );
authRouter.post('/verifyAccount', userAuthMiddleware, verifyEmail);
authRouter.post('/isAuth', userAuthMiddleware, isAuthenticated);
authRouter.post('/resetOtp', resetOtp);
authRouter.post('/resetPassword', resetPassword);

export default authRouter;