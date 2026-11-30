import express from 'express';
import {
  getCaretakers,
  getAvailableCaretakers,
  getCaretakerById,
  getAssignedGroups,
  applyCaretaker,
} from '../controllers/caretakerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCaretakers);
router.get('/available', getAvailableCaretakers);
router.get('/:id', getCaretakerById);

router.use(protect);
router.get('/me/groups', authorize('caretaker', 'admin'), getAssignedGroups);
router.post('/apply', applyCaretaker);

export default router;
