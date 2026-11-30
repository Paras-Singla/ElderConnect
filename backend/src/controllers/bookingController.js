import { Booking, Activity, Group, GroupMember, Payment, SeniorProfile, Notification, AuditLog } from '../models/index.js';
import { getIO } from '../config/socket.js';

// @desc    Create a new activity booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const {
      activityId,
      seniorId,
      groupId,
      groupType = 'Public',
      preferredSize = 4,
      guests = [],
      paymentMode = 'UPI',
      simulatePaymentSuccess = true,
    } = req.body;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    if (activity.status !== 'Published') {
      return res.status(400).json({ success: false, message: 'Activity is not open for booking' });
    }

    const seatsRequested = 1 + (groupType === 'Private' && Array.isArray(guests) ? guests.length : 0);
    const availableSeats = activity.totalSeats - activity.bookedSeats;

    if (seatsRequested > availableSeats) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableSeats} seat(s) remaining for this activity`,
      });
    }

    let senior = null;
    if (seniorId) {
      senior = await SeniorProfile.findById(seniorId);
    }
    if (!senior) {
      senior = await SeniorProfile.findOne({ userId: req.user._id });
    }
    if (!senior) {
      return res.status(404).json({ success: false, message: 'Senior profile not found' });
    }

    // Determine target group
    let targetGroup = null;
    if (groupId) {
      targetGroup = await Group.findById(groupId);
    }

    if (!targetGroup) {
      const groupName =
        groupType === 'Private'
          ? `${senior.name.split(' ')[0]}'s Private Outing`
          : `${senior.neighborhood} ${activity.category} Circle`;

      targetGroup = await Group.create({
        name: groupName,
        activityId: activity._id,
        activityTitle: activity.title,
        type: groupType,
        preferredSize: Math.max(2, Math.min(10, Number(preferredSize) || 4)),
        status: simulatePaymentSuccess ? 'Confirmed' : 'Forming',
        createdBy: req.user._id,
        matchingCriteria: {
          distanceRange: groupType === 'Private' ? 'Private Invitation' : '3–5 km',
          commonInterests: [activity.category, ...(senior.interests?.slice(0, 1) || [])],
          mobilityCompatibility: activity.mobilityRequirement,
          preferredTiming: activity.time,
          matchScore: groupType === 'Private' ? 100 : 94,
        },
      });

      // Add senior to group
      await GroupMember.create({
        groupId: targetGroup._id,
        seniorId: senior._id,
        userId: senior.userId || req.user._id,
        name: senior.name,
        neighborhood: senior.neighborhood,
        mobility: senior.mobilityLevel,
        isGuest: false,
        paid: simulatePaymentSuccess,
      });

      // Add guests if private
      if (groupType === 'Private' && Array.isArray(guests)) {
        for (const g of guests) {
          if (g.name) {
            await GroupMember.create({
              groupId: targetGroup._id,
              name: `${g.name} (Guest)`,
              neighborhood: senior.neighborhood,
              mobility: g.mobility || 'Independent',
              relation: g.relation || 'Friend',
              isGuest: true,
              paid: simulatePaymentSuccess,
            });
          }
        }
      }
    } else {
      // Add senior to existing group if not already present
      const alreadyIn = await GroupMember.findOne({ groupId: targetGroup._id, seniorId: senior._id });
      if (!alreadyIn) {
        await GroupMember.create({
          groupId: targetGroup._id,
          seniorId: senior._id,
          userId: senior.userId || req.user._id,
          name: senior.name,
          neighborhood: senior.neighborhood,
          mobility: senior.mobilityLevel,
          isGuest: false,
          paid: simulatePaymentSuccess,
        });
      }
    }

    const totalAmount = activity.price * seatsRequested;
    const randomSuffix = Math.floor(100 + Math.random() * 899);
    const bookingCode = `BK-2026-${randomSuffix}`;
    const receiptId = simulatePaymentSuccess ? `REC-${Math.floor(10000 + Math.random() * 89999)}` : null;

    const booking = await Booking.create({
      bookingCode,
      receiptId,
      seniorId: senior._id,
      seniorName: senior.name,
      userId: req.user._id,
      bookedByRole: req.user.role,
      activityId: activity._id,
      activityTitle: activity.title,
      date: activity.date,
      time: activity.time,
      venue: activity.venue,
      groupId: targetGroup._id,
      groupName: targetGroup.name,
      groupType,
      seatsBooked: seatsRequested,
      amount: totalAmount,
      paymentMode,
      paymentStatus: simulatePaymentSuccess ? 'Paid' : 'Pending',
      bookingStatus: simulatePaymentSuccess ? 'Confirmed' : 'Seat Held',
    });

    // Create payment transaction record
    const payment = await Payment.create({
      paymentCode: `PAY-${Math.floor(500 + Math.random() * 499)}`,
      bookingId: booking._id,
      bookingCode: booking.bookingCode,
      userId: req.user._id,
      userName: req.user.name,
      activityTitle: activity.title,
      amount: totalAmount,
      mode: paymentMode,
      status: simulatePaymentSuccess ? 'Paid' : 'Pending',
      gatewayTransactionId: `SIM-TXN-${Date.now()}`,
    });

    if (simulatePaymentSuccess) {
      activity.bookedSeats = Math.min(activity.totalSeats, activity.bookedSeats + seatsRequested);
      await activity.save();

      const notif = await Notification.create({
        targetRoles: ['senior', 'family', 'admin'],
        recipientUserId: req.user._id,
        title: 'Booking & Advance Payment Confirmed',
        message: `${senior.name}'s booking for ${activity.title} is confirmed. Receipt ${receiptId} issued.`,
        type: 'booking',
      });

      getIO().emit('notification', notif);
    }

    await AuditLog.create({
      userId: req.user._id,
      userRole: req.user.role,
      action: 'BOOKING_CREATED',
      resource: 'Booking',
      resourceId: booking._id.toString(),
      details: { bookingCode, amount: totalAmount, seats: seatsRequested, status: booking.bookingStatus },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(201).json({
      success: true,
      message: simulatePaymentSuccess
        ? 'Booking confirmed and receipt generated'
        : 'Seat held. Please complete advance payment to confirm',
      data: {
        booking,
        payment,
        activity,
        group: targetGroup,
        bookingCode: booking.bookingCode,
        _id: booking._id,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get bookings (role-filtered or admin list)
// @route   GET /api/bookings
// @access  Private
export const getBookings = async (req, res, next) => {
  try {
    const { seniorId, bookingStatus, paymentStatus } = req.query;
    const query = {};

    if (bookingStatus && bookingStatus !== 'All') query.bookingStatus = bookingStatus;
    if (paymentStatus && paymentStatus !== 'All') query.paymentStatus = paymentStatus;

    // Role scoping
    if (req.user.role === 'senior') {
      const senior = await SeniorProfile.findOne({ userId: req.user._id });
      if (senior) {
        query.seniorId = senior._id;
      } else {
        query.userId = req.user._id;
      }
    } else if (req.user.role === 'family') {
      const familySeniors = await SeniorProfile.find({
        $or: [{ familyUserId: req.user._id }],
      });
      const seniorIds = familySeniors.map((s) => s._id);
      query.$or = [{ userId: req.user._id }, { seniorId: { $in: seniorIds } }];
    } else if (seniorId) {
      query.seniorId = seniorId;
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('activityId')
      .populate('groupId')
      .populate('seniorId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const payment = await Payment.findOne({ bookingId: booking._id });

    res.status(200).json({
      success: true,
      data: { booking, payment },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel booking and initiate policy-based refund
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    // Release seats on activity
    const activity = await Activity.findById(booking.activityId);
    if (activity) {
      activity.bookedSeats = Math.max(0, activity.bookedSeats - booking.seatsBooked);
      await activity.save();
    }

    // Determine refund amount based on cancellation policy
    let refundPercentage = 100;
    try {
      const activityDateTime = new Date(`${booking.date} ${booking.time}`);
      const hoursUntilActivity = (activityDateTime - new Date()) / (1000 * 60 * 60);
      if (hoursUntilActivity < 12) {
        refundPercentage = 0;
      } else if (hoursUntilActivity < 24) {
        refundPercentage = 50;
      }
    } catch {
      refundPercentage = 100;
    }

    const refundAmount = Math.round((booking.amount * refundPercentage) / 100);

    booking.bookingStatus = 'Cancelled';
    booking.paymentStatus = refundAmount > 0 ? 'Refund Initiated' : 'Cancelled';
    booking.cancellationReason = reason || 'User requested cancellation';
    booking.cancelledAt = new Date();
    await booking.save();

    // Update payment record
    await Payment.findOneAndUpdate(
      { bookingId: booking._id },
      {
        status: refundAmount > 0 ? 'Refunded' : 'Failed',
        refundAmount,
        refundReason: reason || 'Standard cancellation policy applied',
      }
    );

    const notif = await Notification.create({
      targetRoles: ['senior', 'family', 'admin'],
      recipientUserId: booking.userId,
      title: 'Booking Cancelled',
      message: `Booking ${booking.bookingCode} for ${booking.activityTitle} cancelled. Refund of ₹${refundAmount} (${refundPercentage}%) initiated.`,
      type: 'booking',
    });

    getIO().emit('notification', notif);

    await AuditLog.create({
      userId: req.user._id,
      userRole: req.user.role,
      action: 'BOOKING_CANCELLED',
      resource: 'Booking',
      resourceId: booking._id.toString(),
      details: { refundAmount, refundPercentage, reason },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: `Booking cancelled successfully. Refund of ₹${refundAmount} (${refundPercentage}%) processed.`,
      data: { booking, refundAmount, refundPercentage },
    });
  } catch (err) {
    next(err);
  }
};
