import { Payment } from '../models/Payment.js';
import { Booking } from '../models/Booking.js';
import { Activity } from '../models/Activity.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { getIO } from '../config/socket.js';
import { paymentProvider } from '../services/paymentProvider.js';
import { notificationProvider } from '../services/notificationProvider.js';

// @desc    Process / simulate a payment for a booking
// @route   POST /api/payments
// @access  Private
export const createPayment = async (req, res, next) => {
  try {
    const { bookingId, mode = 'UPI', amount } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'bookingId is required' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Authorization check: only the booking owner or admin can pay
    if (
      req.user.role !== 'admin' &&
      booking.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to make a payment for this booking',
      });
    }

    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been paid for',
      });
    }

    const finalAmount = amount || booking.amount || booking.totalAmount || 0;
    const paymentCode = `PAY-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // Create order through payment gateway provider abstraction
    const order = await paymentProvider.createOrder({
      amount: finalAmount,
      receipt: paymentCode,
      notes: { bookingId: booking._id.toString(), activityTitle: booking.activityTitle },
    });
    const gatewayTransactionId = order.id;

    const payment = await Payment.create({
      paymentCode,
      bookingId: booking._id,
      bookingCode: booking.bookingCode,
      userId: req.user._id,
      userName: req.user.name,
      activityTitle: booking.activityTitle,
      amount: finalAmount,
      mode,
      status: 'Paid',
      gatewayTransactionId,
      paidAt: new Date(),
    });

    // Update booking payment and status
    booking.paymentStatus = 'Paid';
    booking.paymentReference = gatewayTransactionId;
    booking.bookingStatus = 'Confirmed';
    await booking.save();

    // Create confirmation in-app notification
    await Notification.create({
      targetRoles: [req.user.role],
      recipientUserId: req.user._id,
      title: 'Payment Confirmed',
      message: `Your payment of ₹${finalAmount} for "${booking.activityTitle}" was successful. Booking is confirmed.`,
      type: 'payment',
      link: `/bookings/${booking._id}`,
    });

    // Send transactional confirmation email via NotificationProvider
    if (req.user.email) {
      notificationProvider.sendBookingConfirmation({
        email: req.user.email,
        name: req.user.name,
        activityTitle: booking.activityTitle,
        date: booking.date,
        time: booking.time,
        bookingCode: booking.bookingCode,
        amount: finalAmount,
      }).catch((e) => console.warn('Email dispatch warning:', e.message));
    }

    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'PAYMENT_PROCESSED',
      resource: 'Payment',
      resourceId: payment._id.toString(),
      entity: 'Payment',
      entityId: payment._id,
      details: {
        paymentCode,
        amount: finalAmount,
        bookingCode: booking.bookingCode,
        gatewayTransactionId,
      },
    });

    // Real-time socket emission
    const io = getIO();
    if (io) {
      io.to(`user:${req.user._id.toString()}`).emit('payment_completed', {
        payment,
        booking,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Payment processed successfully',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments (admin) or user's payments
// @route   GET /api/payments
// @access  Private
export const getPayments = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.bookingId) {
      filter.bookingId = req.query.bookingId;
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      Payment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Payment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('bookingId');
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (
      req.user.role !== 'admin' &&
      payment.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Process refund according to 48h / 24-48h cancellation policy
// @route   POST /api/payments/:id/refund
// @access  Private
export const processRefund = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (
      req.user.role !== 'admin' &&
      payment.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (payment.status === 'Refunded') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been refunded',
      });
    }

    const booking = await Booking.findById(payment.bookingId);
    let refundPercentage = 1.0;
    let refundReason = req.body.reason || 'User requested cancellation';

    if (booking && booking.activityDate) {
      const activityDateTime = new Date(booking.activityDate);
      const hoursUntilActivity = (activityDateTime - new Date()) / (1000 * 60 * 60);

      if (hoursUntilActivity > 48) {
        refundPercentage = 1.0; // 100% refund
        refundReason += ' (Full refund >48h policy)';
      } else if (hoursUntilActivity >= 24) {
        refundPercentage = 0.5; // 50% refund
        refundReason += ' (50% refund 24-48h policy)';
      } else {
        refundPercentage = 0; // No refund
        refundReason += ' (No refund <24h policy)';
      }
    }

    const refundAmount = Math.round(payment.amount * refundPercentage);

    let refundReceipt = null;
    if (refundAmount > 0) {
      refundReceipt = await paymentProvider.issueRefund({
        paymentId: payment.gatewayTransactionId || payment._id.toString(),
        amount: refundAmount,
        reason: refundReason,
      });
    }

    payment.status = refundAmount > 0 ? 'Refunded' : payment.status;
    payment.refundAmount = refundAmount;
    payment.refundReason = refundReason;
    if (refundReceipt?.id) {
      payment.refundReference = refundReceipt.id;
    }
    await payment.save();

    if (booking) {
      booking.paymentStatus = refundAmount > 0 ? 'Refunded' : booking.paymentStatus;
      booking.bookingStatus = 'Cancelled';
      await booking.save();
    }

    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'PAYMENT_REFUNDED',
      resource: 'Payment',
      resourceId: payment._id.toString(),
      entity: 'Payment',
      entityId: payment._id,
      details: { refundAmount, refundPercentage, refundReason },
    });

    res.status(200).json({
      success: true,
      message: `Refund processed: ₹${refundAmount} (${refundPercentage * 100}%)`,
      data: {
        payment,
        refundAmount,
        refundPercentage: refundPercentage * 100,
        refundReason,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get downloadable/printable receipt data
// @route   GET /api/payments/:id/receipt
// @access  Private
export const getReceipt = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    const booking = await Booking.findById(payment.bookingId);
    const baseFee = Math.round(payment.amount * 0.85);
    const gst = Math.round(payment.amount * 0.05);
    const caretakerSupportFee = payment.amount - baseFee - gst;

    const receipt = {
      receiptNumber: `REC-${payment.paymentCode}`,
      transactionId: payment.gatewayTransactionId,
      date: payment.paidAt,
      customer: {
        name: payment.userName,
        userId: payment.userId,
      },
      activity: {
        title: payment.activityTitle,
        bookingCode: payment.bookingCode,
        date: booking ? booking.activityDate : 'Scheduled date',
        seats: booking ? booking.participantsCount : 1,
      },
      lineItems: [
        { description: 'Activity Outing Base Fee', amount: baseFee },
        { description: 'Dedicated Caretaker & Medical Support', amount: caretakerSupportFee },
        { description: 'GST (5%)', amount: gst },
      ],
      totalPaid: payment.amount,
      mode: payment.mode,
      status: payment.status,
      ngoDetails: {
        name: 'ElderConnect Senior Foundation',
        registrationNo: 'NGO-PB-2024-8841',
        address: 'Sector 14, Urban Estate, Patiala, Punjab 147002',
        email: 'care@elderconnect.org',
        helpline: '+91 1800-ELDER-CARE',
      },
    };

    res.status(200).json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    next(error);
  }
};
