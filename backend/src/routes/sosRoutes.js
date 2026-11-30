import express from 'express';
import {
  triggerSOS,
  getActiveSOS,
  getAllSOS,
  getSOSById,
  acknowledgeSOS,
  updateSOSStatus,
} from '../controllers/sosController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateSOS } from '../validators/requestValidators.js';

const router = express.Router();

router.use(protect);

router.post('/trigger', validateSOS, triggerSOS);
router.get('/active', getActiveSOS);
router.get('/', getAllSOS);
router.get('/:id', getSOSById);
router.patch('/:id/acknowledge', authorize('admin', 'caretaker'), acknowledgeSOS);
router.patch('/:id/status', authorize('admin', 'caretaker'), updateSOSStatus);

export default router;
