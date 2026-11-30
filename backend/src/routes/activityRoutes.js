import express from 'express';
import {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  getFeaturedActivities,
  getCategories,
  searchActivities,
} from '../controllers/activityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getActivities);
router.get('/featured', getFeaturedActivities);
router.get('/categories', getCategories);
router.get('/search', searchActivities);
router.get('/:id', getActivityById);

// Admin-only routes
router.use(protect);
router.post('/', authorize('admin'), createActivity);
router.put('/:id', authorize('admin'), updateActivity);
router.delete('/:id', authorize('admin'), deleteActivity);

export default router;
