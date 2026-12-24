import rateLimit from 'express-rate-limit';
import { envConfig } from '../config/env.config.js';

const base = {
    standardHeaders: true,
    legacyHeaders: false,
    skip: ()=> envConfig.isTest,
};

export const apiLimiter = rateLimit({
    ...base,
    windowMs: 15*60*1000,
    max: 300,
    message: {success: false, message: 'Too many requests, please try again later.'},
});

export const authLimiter = rateLimit({
    ...base,
    windowMs: 15*60*1000,
    max: 20,
    message: {success: false, message: 'Too many attempts, please try again in 15 minutes.'},
});