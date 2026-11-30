import express from 'express';
import {
  getGroupMessages,
  sendMessage,
  markMessagesAsRead,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/group/:groupId', getGroupMessages);
router.post('/group/:groupId', upload.single('image'), sendMessage);
router.patch('/group/:groupId/read', markMessagesAsRead);

export default router;
