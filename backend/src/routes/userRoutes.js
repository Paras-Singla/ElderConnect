import express from 'express';
import {
  getUsers,
  getUserById,
  updateUserStatus,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getUsers);
router.get('/:id', getUserById);
router.patch('/:id/status', authorize('admin'), updateUserStatus);

export default router;
