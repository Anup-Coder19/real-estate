import { Router } from 'express';
import * as ctrl from '../controllers/notification.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validateObjectId } from '../middlewares/validate.middleware.js';

const router = Router();
router.use(protect);

router.get('/', ctrl.getNotifications);
router.patch('/read-all', ctrl.markAllAsRead);
router.patch('/:id/read', validateObjectId('id'), ctrl.markAsRead);

export default router;
