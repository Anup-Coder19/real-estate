import multer from 'multer';
import ApiError from '../utils/apiError.util.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB per image
        files: 10,
    },

    fileFilter: (_req, file, cb) => {
        if (ALLOWED.includes(file.mimetype)) {
            return cb(null, true);
        }

        cb(
            new ApiError(
                400,
                'Only JPG, PNG or WEBP images are allowed.'
            )
        );
    },
});

export const uploadListingImages = upload.array('images', 10);

export const uploadAvatar = upload.single('avatar');