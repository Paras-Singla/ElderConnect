import { User } from '../models/User.js';
import { SeniorProfile } from '../models/SeniorProfile.js';
import { FamilyProfile } from '../models/FamilyProfile.js';
import { CaretakerProfile } from '../models/CaretakerProfile.js';
import { DriverProfile } from '../models/DriverProfile.js';
import { Activity } from '../models/Activity.js';
import { Group } from '../models/Group.js';
import { Booking } from '../models/Booking.js';
import { Payment } from '../models/Payment.js';
import { SOSAlert } from '../models/SOSAlert.js';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';

// @desc    Get comprehensive admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      seniorCount,
      familyCount,
      caretakerCount,
      driverCount,
      activityCount,
      groupCount,
      bookingCount,
      activeSOSCount,
      payments,
      recentBookings,
    ] = await Promise.all([
      SeniorProfile.countDocuments(),
      FamilyProfile.countDocuments(),
      CaretakerProfile.countDocuments(),
      DriverProfile.countDocuments(),
      Activity.countDocuments(),
      Group.countDocuments(),
      Booking.countDocuments(),
      SOSAlert.countDocuments({ status: { $ne: 'Resolved' } }),
      Payment.find({ status: 'Paid' }),
      Booking.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const totalRevenue = payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    const pendingCaretakers = await CaretakerProfile.countDocuments({
      verificationStatus: { $in: ['Pending', 'Under Review'] },
    });
    const pendingDrivers = await DriverProfile.countDocuments({
      verificationStatus: { $in: ['Pending', 'Under Review'] },
    });

    res.status(200).json({
      success: true,
      data: {
        users: {
          seniors: seniorCount,
          families: familyCount,
          caretakers: caretakerCount,
          drivers: driverCount,
          totalUsers: seniorCount + familyCount + caretakerCount + driverCount,
        },
        operations: {
          activities: activityCount,
          groups: groupCount,
          bookings: bookingCount,
          totalRevenue,
          activeSOS: activeSOSCount,
          pendingVerifications: pendingCaretakers + pendingDrivers,
        },
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending caretaker and driver verifications
// @route   GET /api/admin/verifications
// @access  Private (Admin only)
export const getPendingVerifications = async (req, res, next) => {
  try {
    const [caretakers, drivers] = await Promise.all([
      CaretakerProfile.find({
        verificationStatus: { $in: ['Pending', 'Under Review'] },
      }).populate('userId', 'email mobile status'),
      DriverProfile.find({
        verificationStatus: { $in: ['Pending', 'Under Review'] },
      }).populate('userId', 'email mobile status'),
    ]);

    res.status(200).json({
      success: true,
      data: {
        caretakers,
        drivers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review verification for caretaker or driver
// @route   PATCH /api/admin/verifications/:type/:id
// @access  Private (Admin only)
export const reviewVerification = async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const { status, remarks } = req.body; // status: 'Approved' | 'Rejected' | 'Under Review'

    if (!['Approved', 'Rejected', 'Under Review'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved, Rejected, or Under Review',
      });
    }

    let profile = null;
    let userModelId = null;

    if (type === 'caretaker') {
      profile = await CaretakerProfile.findById(id);
    } else if (type === 'driver') {
      profile = await DriverProfile.findById(id);
    } else {
      return res.status(400).json({ success: false, message: 'Invalid type' });
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: `${type} profile not found` });
    }

    profile.verificationStatus = status;
    await profile.save();

    userModelId = profile.userId;

    // Send notification to the user
    await Notification.create({
      recipientUserId: userModelId,
      targetRoles: [type],
      title: `Verification Status: ${status}`,
      message: `Your ${type} profile has been ${status.toLowerCase()} by admin. ${remarks || ''}`,
      type: 'verification',
    });

    // Create Audit Log
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: `${type.toUpperCase()}_VERIFICATION_${status.toUpperCase()}`,
      resource: type === 'caretaker' ? 'CaretakerProfile' : 'DriverProfile',
      resourceId: profile._id.toString(),
      entity: type === 'caretaker' ? 'CaretakerProfile' : 'DriverProfile',
      entityId: profile._id,
      details: { status, remarks, name: profile.name },
    });

    res.status(200).json({
      success: true,
      message: `${type} verification updated to ${status}`,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin only)
export const getAuditLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 30;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      AuditLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform analytics & metrics
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
export const getAnalytics = async (req, res, next) => {
  try {
    // Top activities by booking count
    const topActivities = await Booking.aggregate([
      { $group: { _id: '$activityTitle', bookings: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
    ]);

    // Booking status distribution
    const bookingStatusCounts = await Booking.aggregate([
      { $group: { _id: '$bookingStatus', count: { $sum: 1 } } },
    ]);

    // Group status distribution
    const groupStatusCounts = await Group.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        topActivities,
        bookingStatusCounts,
        groupStatusCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed operational dataset (Admins only)
// @route   POST /api/admin/seed-data
// @access  Private (Admin only)
export const seedOperationalDataHandler = async (req, res, next) => {
  try {
    const { seedOperationalData } = await import('../seed/seedOperationalData.js');
    const result = await seedOperationalData();
    res.status(200).json({
      success: true,
      message: 'Operational dataset seeded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
