import express from 'express';
import { registerVallidator, loginValidator } from '../validators/auth.validator.js';
import { login, logout, register } from '../controllers/auth.controller.js';


const authRouter = express.Router();

//All the routes for the Authentication
authRouter.post('/register', registerVallidator, register);
authRouter.post('/login', loginValidator, login);
authRouter.post('/logout', logout);
authRouter.post('/verifyOtp');
authRouter.post('/verifyAccount');
authRouter.post('/isAuth');
authRouter.post('/resetOtp');
authRouter.post('/resetPassword');

export default authRouter;