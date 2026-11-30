import express from 'express';
import {
  getTrips,
  getTripById,
  respondToTrip,
  updateTripStatus,
  updateStopCheckIn,
  assignDriver,
} from '../controllers/transportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getTrips);
router.get('/:id', getTripById);
router.patch('/:id/respond', authorize('driver', 'admin'), respondToTrip);
router.patch('/:id/status', authorize('driver', 'caretaker', 'admin'), updateTripStatus);
router.patch('/:id/stops/:stopId', authorize('driver', 'caretaker', 'admin'), updateStopCheckIn);
router.patch('/:id/assign-driver', authorize('admin'), assignDriver);

export default router;
