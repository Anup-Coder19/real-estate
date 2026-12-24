import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import listingRoutes from './listing.routes.js';
import searchRoutes from './search.routes.js';
import favoriteRoutes from './favorite.routes.js';
import messageRoutes from './message.routes.js';
import scheduleVisitRoutes from './scheduleVisit.routes.js';
import contactRequestRoutes from './contactRequest.routes.js';
import notificationRoutes from './notification.routes.js';
import reportRoutes from './report.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, message: 'API is running' }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/listings', listingRoutes);
router.use('/search', searchRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/messages', messageRoutes);
router.use('/visits', scheduleVisitRoutes);
router.use('/contact-requests', contactRequestRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);

export default router;
