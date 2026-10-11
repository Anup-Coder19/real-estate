import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.route.js';
import userRouter from './routes/user.route.js';
import { envConfig } from './config/env.config.js';


const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: envConfig.CLIENT_URL, credentials: true}));

//Api endpoints
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);



export default app;

