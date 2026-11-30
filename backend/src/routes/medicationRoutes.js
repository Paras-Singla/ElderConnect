import express from 'express';
import {
  getMedicationSchedules,
  createMedicationSchedule,
  updateMedicationSchedule,
  deleteMedicationSchedule,
  getMedicationLogs,
  markMedicationTaken,
  getAdherenceStats,
} from '../controllers/medicationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMedicationSchedules);
router.post('/', createMedicationSchedule);
router.put('/:id', updateMedicationSchedule);
router.delete('/:id', deleteMedicationSchedule);

router.get('/logs', getMedicationLogs);
router.patch('/logs/:id/taken', markMedicationTaken);
router.get('/adherence', getAdherenceStats);

export default router;
