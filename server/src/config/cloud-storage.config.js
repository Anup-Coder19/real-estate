import { v2 as cloudinary } from 'cloudinary';
import { envConfig } from './env.config.js';

const { cloudName, apiKey, apiSecret } = envConfig.CLOUDINARY;

export const isCloudinaryConfigured = Boolean(
    cloudName && apiKey && apiSecret
);

if (isCloudinaryConfigured) {
    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
    });
}

export default cloudinary;