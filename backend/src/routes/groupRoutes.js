import express from 'express';
import {
  createGroup,
  getGroups,
  getGroupById,
  joinGroup,
  addGuestToGroup,
  getGroupMembers,
  updateGroupStatus,
  calculateMatchScore,
} from '../controllers/groupController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getGroups);
router.get('/:id', getGroupById);
router.get('/:id/members', getGroupMembers);

router.use(protect);
router.post('/', createGroup);
router.post('/:id/join', joinGroup);
router.post('/:id/guest', addGuestToGroup);
router.post('/:id/match-score', calculateMatchScore);
router.patch('/:id/status', authorize('admin', 'caretaker'), updateGroupStatus);

export default router;
