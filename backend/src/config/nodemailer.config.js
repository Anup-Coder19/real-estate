import nodemailer from 'nodemailer';
import { envConfig } from './env.config.js';

const transporter = nodemailer.createTransport({
    host:"smtp.gmail.com",
    port:465,
    secure:true,
    auth:{
        user: envConfig.SMTP_EMAIL , 
        pass: envConfig.SMTP_PASS
    }
});

export default transporter;