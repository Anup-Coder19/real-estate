import 'dotenv/config';

export const envConfig = {
        PORT: process.env.PORT || 4000,
        JWT_SECRET:process.env,
        MONGODB_URI:process.env,
        NODE_ENV:process.env,
        SMTP_EMAIL:process.env,
        SMTP_PASS:process.env

}