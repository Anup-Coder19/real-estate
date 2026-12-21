import 'dotenv/config';

const isTest = process.env.NODE_ENV === 'test';
const required = (key, fallback) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const envConfig = {
    PORT: Number(process.env.PORT) || 4000,
    JWT_SECRET: required('JWT_SECRET'),
    MONGODB_URI: isTest ? required('MONGODB_URI_TEST', process.env.MONGODB_URI) : required('MONGODB_URI'),
    NODE_ENV: process.env.NODE_ENV || 'development',
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    MAIL_FROM_EMAIL: process.env.MAIL_FROM_EMAIL, 
    MAIL_FROM_NAME: process.env.MAIL_FROM_NAME || 'Basobas Nepal',
    CLIENT_URL: process.env.CLIENT_URL,
    isProd: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test',
    CLOUDINARY: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
};