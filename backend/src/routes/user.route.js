import express from 'express';
import userAuthMiddleware from '../middlewares/auth.middleware';
import { getUserData } from '../controllers/user.controller';


const userRouter = express.Router();

userRouter.get('/userData', userAuthMiddleware, getUserData);

export default userRouter;