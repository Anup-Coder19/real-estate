import { Router } from 'express';
import { searchListings } from '../controllers/search.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { searchQuerySchema } from '../validators/search.validator.js';

const router = Router();
router.get('/', validate(searchQuerySchema, 'query'), searchListings);
export default router;
