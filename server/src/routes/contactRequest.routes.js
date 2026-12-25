import { Router } from 'express';
import * as ctrl from '../controllers/contactRequest.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate, validateObjectId } from '../middlewares/validate.middleware.js';
import { contactRequestSchema, contactStatusSchema } from '../validators/contact.validator.js';

const router = Router();
router.use(protect);

router.post('/', validate(contactRequestSchema), ctrl.createContactRequest);
router.get('/', ctrl.getContactRequests); // ?box=received|sent
router.patch('/:id/status', validateObjectId('id'), validate(contactStatusSchema), ctrl.updateContactStatus);

export default router;
