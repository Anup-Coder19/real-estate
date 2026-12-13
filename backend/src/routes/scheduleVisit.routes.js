import { Router } from 'express';
import * as ctrl from '../controllers/scheduleVisit.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate, validateObjectId } from '../middlewares/validate.middleware.js';
import { scheduleVisitSchema, visitStatusSchema } from '../validators/contact.validator.js';

const router = Router();
router.use(protect);

router.post('/', validate(scheduleVisitSchema), ctrl.requestVisit);
router.get('/', ctrl.getMyVisits);
router.patch('/:id/status', validateObjectId('id'), validate(visitStatusSchema), ctrl.updateVisitStatus);

export default router;
