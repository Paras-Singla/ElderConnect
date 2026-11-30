import express from 'express';
import {
  getSeniors,
  getSeniorById,
  createSenior,
  updateSenior,
} from '../controllers/seniorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getSeniors);
router.get('/:id', getSeniorById);
router.post('/', authorize('admin', 'senior', 'family'), createSenior);
router.put('/:id', updateSenior);

export default router;
