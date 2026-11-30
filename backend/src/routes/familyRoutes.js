import express from 'express';
import {
  getLinkedSeniors,
  linkSenior,
  updateConsent,
} from '../controllers/familyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/linked-seniors', authorize('family', 'admin'), getLinkedSeniors);
router.post('/link-senior', authorize('family', 'admin'), linkSenior);
router.patch('/consent/:consentId', authorize('family', 'senior', 'admin'), updateConsent);

export default router;
