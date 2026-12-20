import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { updateProfileSchema, changePasswordSchema } from '../validators/user.validator.js';
import { getUserData, updateProfile, changePassword } from '../controllers/user.controller.js';

const userRouter = express.Router();

userRouter.get('/userData', protect, getUserData);
userRouter.patch('/me', protect, validate(updateProfileSchema), updateProfile);
userRouter.put('/me/password', protect, validate(changePasswordSchema), changePassword);

export default userRouter;