import express from 'express';
import {
  getDrivers,
  getDriverById,
  getDriverTrips,
} from '../controllers/driverController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDrivers);
router.get('/:id', getDriverById);

router.use(protect);
router.get('/me/trips', authorize('driver', 'admin'), getDriverTrips);

export default router;
