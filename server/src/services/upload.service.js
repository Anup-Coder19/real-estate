import cloudinary, {
    isCloudinaryConfigured,
} from '../config/cloud-storage.config.js';

import ApiError from '../utils/apiError.util.js';
import { logger } from '../utils/logger.util.js';

export const uploadImageBuffer = (
    buffer,
    folder = 'real-estate/listings'
) =>
    new Promise((resolve, reject) => {
        if (!isCloudinaryConfigured) {
            return reject(
                new ApiError(
                    503,
                    'Image storage is not configured on the server.'
                )
            );
        }

        if (!buffer || !Buffer.isBuffer(buffer)) {
            return reject(
                new ApiError(400, 'A valid image buffer is required.')
            );
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                transformation: [
                    {
                        width: 1600,
                        crop: 'limit',
                        quality: 'auto',
                    },
                ],
            },
            (err, result) => {
                if (err) {
                    return reject(
                        new ApiError(502, 'Image upload to Cloudinary failed.')
                    );
                }

                if (!result?.secure_url || !result?.public_id) {
                    return reject(
                        new ApiError(502, 'Cloudinary returned an invalid result.')
                    );
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                });
            }
        );

        stream.on('error', reject);
        stream.end(buffer);
    });

export const deleteImage = async (publicId) => {
    if (!isCloudinaryConfigured || !publicId) return;

    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (err) {
        logger.warn(
            `Could not delete image ${publicId}: ${err.message}`
        );
    }
};