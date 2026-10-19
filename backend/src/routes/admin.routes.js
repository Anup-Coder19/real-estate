import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validate, validateObjectId } from '../middlewares/validate.middleware.js';
import { rejectListingSchema, myListingsQuerySchema } from '../validators/listing.validator.js';
import { adminUsersQuerySchema } from '../validators/user.validator.js';
import { userStatusSchema, resolveReportSchema, reportsQuerySchema } from '../validators/contact.validator.js';

const router = Router();
router.use(protect, authorizeRoles('admin'));

// Listing verification queue
router.get('/listings', validate(myListingsQuerySchema, 'query'), ctrl.getListings); // ?status=pending (default)
router.patch('/listings/:id/approve', validateObjectId('id'), ctrl.approveListing);
router.patch('/listings/:id/reject', validateObjectId('id'), validate(rejectListingSchema), ctrl.rejectListing);

// User management
router.get('/users', validate(adminUsersQuerySchema, 'query'), ctrl.getUsers);
router.patch('/users/:id/status', validateObjectId('id'), validate(userStatusSchema), ctrl.setUserStatus);

// Flagged content
router.get('/reports', validate(reportsQuerySchema, 'query'), ctrl.getReports);
router.patch('/reports/:id', validateObjectId('id'), validate(resolveReportSchema), ctrl.resolveReport);

export default router;
