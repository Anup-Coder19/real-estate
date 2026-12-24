import { Router } from 'express';
import * as ctrl from '../controllers/favorite.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validateObjectId } from '../middlewares/validate.middleware.js';

const router = Router();
router.use(protect);

router.get('/', ctrl.getFavorites);
router.post('/:listingId', validateObjectId('listingId'), ctrl.addFavorite);
router.delete('/:listingId', validateObjectId('listingId'), ctrl.removeFavorite);

export default router;
