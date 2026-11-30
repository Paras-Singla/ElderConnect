import { body } from 'express-validator';
import { validate } from '../middleware/validatorMiddleware.js';

export const validateRegister = [
  body('name').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role')
    .isIn(['senior', 'family', 'caretaker', 'driver'])
    .withMessage('Role must be one of: senior, family, caretaker, driver (Admin registration must use bootstrap CLI)'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+ -]{10,15}$/)
    .withMessage('Please provide a valid 10-digit mobile number'),
  validate,
];

export const validateLogin = [
  body().custom((value, { req }) => {
    const id = req.body.identifier || req.body.email || req.body.phone;
    if (!id || typeof id !== 'string' || id.trim() === '') {
      throw new Error('Email or mobile number is required for login');
    }
    if (!req.body.isOtp && (!req.body.password || req.body.password.trim() === '')) {
      throw new Error('Password is required');
    }
    return true;
  }),
  validate,
];

export const validateBooking = [
  body('activityId').notEmpty().withMessage('Activity ID is required'),
  body('seniorId').notEmpty().withMessage('Senior ID is required'),
  body('paymentMode')
    .optional()
    .isIn(['Cash', 'Online', 'UPI', 'Waived'])
    .withMessage('Payment mode must be Cash, Online, UPI, or Waived'),
  validate,
];

export const validateSOS = [
  body('emergencyType')
    .optional()
    .isIn(['Medical', 'Fall', 'Disorientation', 'Transport', 'General', 'Safety'])
    .withMessage('Invalid emergency type classification'),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid coordinate between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid coordinate between -180 and 180'),
  validate,
];

export const validatePayment = [
  body('bookingId').notEmpty().withMessage('Booking ID is required'),
  body('amount').isFloat({ min: 1 }).withMessage('Payment amount must be greater than zero'),
  body('paymentMethod')
    .optional()
    .isIn(['UPI', 'Card', 'NetBanking', 'Cash', 'Mock', 'Razorpay'])
    .withMessage('Invalid payment method'),
  validate,
];
