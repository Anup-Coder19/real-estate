import { Router } from 'express';
import * as ctrl from '../controllers/listing.controller.js';
import { protect, optionalAuth } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validate, validateObjectId } from '../middlewares/validate.middleware.js';
import { uploadListingImages } from '../middlewares/upload.middleware.js';
import {
  validateCreateListing, updateListingSchema, availabilitySchema, myListingsQuerySchema,
} from '../validators/listing.validator.js';

const router = Router();
const lister = authorizeRoles('landlord', 'agent', 'admin');

// Public browsing/filtering lives in /search. These routes manage individual listings.
router.get('/mine', protect, lister, validate(myListingsQuerySchema, 'query'), ctrl.getMyListings);
router.post('/', protect, lister, validateCreateListing, ctrl.createListing); // wizard step: details -> draft

router.get('/:id', validateObjectId('id'), optionalAuth, ctrl.getListing);
router.put('/:id', protect, lister, validateObjectId('id'), validate(updateListingSchema), ctrl.updateListing);
router.delete('/:id', protect, lister, validateObjectId('id'), ctrl.deleteListing);

router.post('/:id/images', protect, lister, validateObjectId('id'), uploadListingImages, ctrl.uploadImages); // wizard step: photos
router.delete('/:id/images', protect, lister, validateObjectId('id'), ctrl.deleteImage); // ?publicId=...
router.post('/:id/submit', protect, lister, validateObjectId('id'), ctrl.submitListing); // wizard step: submit for verification
router.patch('/:id/availability', protect, lister, validateObjectId('id'), validate(availabilitySchema), ctrl.setAvailability);

export default router;
