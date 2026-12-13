import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { envConfig } from './config/env.config.js';
import routes from './routes/index.routes.js';
import { apiLimiter } from './middlewares/rateLimiter.middleware.js';
import {notFound, errorHandler} from './middlewares/errorHandler.middleware.js'


const app = express();
app.use(helmet());
app.use(cors({origin: envConfig.CLIENT_URL, credentials: true}));
app.use(express.json({limit: '1mb'}));
app.use(express.urlencoded({extended: true}));
if (!envConfig.isTest) app.use(morgan(envConfig.isProd ? 'combined' : 'dev'));
app.use(cookieParser());

//Api endpoints
app.use('/api/v1', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;

