import express from 'express';
import {
  createPayment,
  getPayments,
  getPaymentById,
  processRefund,
  getReceipt,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validatePayment } from '../validators/requestValidators.js';

const router = express.Router();

router.use(protect);

router.post('/', validatePayment, createPayment);
router.get('/', getPayments);
router.get('/:id', getPaymentById);
router.post('/:id/refund', processRefund);
router.get('/:id/receipt', getReceipt);

export default router;
