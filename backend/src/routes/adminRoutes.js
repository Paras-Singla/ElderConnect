import express from 'express';
import {
  getDashboardStats,
  getPendingVerifications,
  reviewVerification,
  getAuditLogs,
  getAnalytics,
  seedOperationalDataHandler,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/verifications', getPendingVerifications);
router.patch('/verifications/:type/:id', reviewVerification);
router.get('/audit-logs', getAuditLogs);
router.get('/analytics', getAnalytics);
router.post('/seed-data', seedOperationalDataHandler);

export default router;
