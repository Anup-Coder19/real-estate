import { Router } from 'express';
import * as ctrl from '../controllers/message.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate, validateObjectId } from '../middlewares/validate.middleware.js';
import { startConversationSchema, sendMessageSchema } from '../validators/contact.validator.js';

const router = Router();
router.use(protect);

router.post('/', validate(startConversationSchema), ctrl.startConversation);
router.get('/conversations', ctrl.getConversations);
router.get('/conversations/:id', validateObjectId('id'), ctrl.getMessages);
router.post('/conversations/:id', validateObjectId('id'), validate(sendMessageSchema), ctrl.sendMessage);

export default router;
