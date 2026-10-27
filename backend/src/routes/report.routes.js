import { Router } from 'express';
import { createReport } from '../controllers/report.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { reportSchema } from '../validators/contact.validator.js';

const router = Router();
router.post('/', protect, validate(reportSchema), createReport);
export default router;
