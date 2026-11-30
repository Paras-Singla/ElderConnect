import { TransportTrip } from '../models/TransportTrip.js';
import { DriverProfile } from '../models/DriverProfile.js';
import { Group } from '../models/Group.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { getIO } from '../config/socket.js';

// @desc    Get all transport trips (filtered by role / query)
// @route   GET /api/transport
// @access  Private
export const getTrips = async (req, res, next) => {
  try {
    const filter = {};

    // If driver, only show their trips
    if (req.user.role === 'driver') {
      const driverProfile = await DriverProfile.findOne({ userId: req.user._id });
      if (driverProfile) {
        filter.driverId = driverProfile._id;
      }
    } else if (req.user.role === 'caretaker') {
      const caretakerProfile = await CaretakerProfile.findOne({ userId: req.user._id });
      if (caretakerProfile) {
        filter.caretakerId = caretakerProfile._id;
      } else if (req.query.caretakerId) {
        filter.caretakerId = req.query.caretakerId;
      }
    }

    if (req.query.tripStatus) {
      filter.tripStatus = req.query.tripStatus;
    }
    if (req.query.date) {
      filter.date = req.query.date;
    }
    if (req.query.groupId) {
      filter.groupId = req.query.groupId;
    }

    const trips = await TransportTrip.find(filter)
      .populate('driverId', 'name mobile vehicleType vehicleNumber rating')
      .populate('caretakerId', 'name mobile photo badge')
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transport trip by ID
// @route   GET /api/transport/:id
// @access  Private
export const getTripById = async (req, res, next) => {
  try {
    const trip = await TransportTrip.findById(req.params.id)
      .populate('driverId', 'name mobile vehicleType vehicleNumber rating photo')
      .populate('caretakerId', 'name mobile photo badge');

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Transport trip not found' });
    }

    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Driver responds to trip assignment (Accept/Decline)
// @route   PATCH /api/transport/:id/respond
// @access  Private (Driver only)
export const respondToTrip = async (req, res, next) => {
  try {
    const { action } = req.body; // 'Accepted' | 'Declined'
    if (!['Accepted', 'Declined'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Must be Accepted or Declined',
      });
    }

    const trip = await TransportTrip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    trip.driverAcceptance = action;
    if (action === 'Accepted') {
      trip.tripStatus = 'Accepted';
    } else {
      trip.driverName = 'Reassigning driver...';
      trip.tripStatus = 'Requested';
    }
    await trip.save();

    // Socket notify
    const io = getIO();
    if (io) {
      io.to(`group:${trip.groupId.toString()}`).emit('trip_status_changed', {
        tripId: trip._id,
        driverAcceptance: action,
        tripStatus: trip.tripStatus,
      });
    }

    res.status(200).json({
      success: true,
      message: `Trip assignment ${action.toLowerCase()}`,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip status (e.g., 'On the Way', 'Arrived at Pickup', 'Completed')
// @route   PATCH /api/transport/:id/status
// @access  Private (Driver, Caretaker, Admin)
export const updateTripStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = [
      'Requested',
      'Assigned',
      'Accepted',
      'On the Way',
      'Arrived at Pickup',
      'Passengers Picked Up',
      'Arrived at Destination',
      'Completed',
      'Cancelled',
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const trip = await TransportTrip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    trip.tripStatus = status;
    await trip.save();

    // Update group status if completed
    if (status === 'Completed') {
      await Group.findByIdAndUpdate(trip.groupId, { status: 'Completed' });
      // Update driver trip count
      if (trip.driverId) {
        await DriverProfile.findByIdAndUpdate(trip.driverId, {
          $inc: { totalTrips: 1 },
        });
      }
    }

    // Broadcast update via socket
    const io = getIO();
    if (io) {
      io.to(`group:${trip.groupId.toString()}`).emit('trip_status_changed', {
        tripId: trip._id,
        tripStatus: status,
      });
    }

    // Send notification
    await Notification.create({
      targetRoles: ['senior', 'family', 'caretaker'],
      title: `Transport Update: ${status}`,
      message: `Trip for "${trip.activityTitle}" is now: ${status}. Driver: ${trip.driverName}`,
      type: 'transport',
      link: `/transport/${trip._id}`,
    });

    res.status(200).json({
      success: true,
      message: `Trip status updated to ${status}`,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update senior stop check-in/out status
// @route   PATCH /api/transport/:id/stops/:stopId
// @access  Private (Driver, Caretaker, Admin)
export const updateStopCheckIn = async (req, res, next) => {
  try {
    const { id, stopId } = req.params;
    const { checkInStatus } = req.body;
    const allowed = ['Waiting', 'Picked Up', 'At Venue', 'Dropped Off', 'Absent / Cancelled'];

    if (!allowed.includes(checkInStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const trip = await TransportTrip.findById(id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    const stop = trip.stops.id(stopId);
    if (!stop) {
      return res.status(404).json({ success: false, message: 'Stop not found in trip' });
    }

    stop.checkInStatus = checkInStatus;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (checkInStatus === 'Picked Up') {
      stop.pickedUpAt = nowTime;
    } else if (checkInStatus === 'At Venue') {
      stop.arrivedVenueAt = nowTime;
    } else if (checkInStatus === 'Dropped Off') {
      stop.droppedOffAt = nowTime;
    }

    await trip.save();

    // Broadcast check-in update to group and family
    const io = getIO();
    if (io) {
      io.to(`group:${trip.groupId.toString()}`).emit('trip_stop_updated', {
        tripId: trip._id,
        stopId: stop._id,
        seniorName: stop.seniorName,
        checkInStatus,
        time: nowTime,
      });
    }

    // Create notification for family/senior
    await Notification.create({
      targetRoles: ['family', 'senior'],
      title: `Senior Status: ${stop.seniorName}`,
      message: `${stop.seniorName} has been marked as "${checkInStatus}" at ${nowTime}`,
      type: 'pickup',
    });

    res.status(200).json({
      success: true,
      message: `Stop updated: ${stop.seniorName} -> ${checkInStatus}`,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign driver to trip (Admin only)
// @route   PATCH /api/transport/:id/assign-driver
// @access  Private (Admin only)
export const assignDriver = async (req, res, next) => {
  try {
    const { driverId } = req.body;
    if (!driverId) {
      return res.status(400).json({ success: false, message: 'driverId is required' });
    }

    const driver = await DriverProfile.findById(driverId);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    const trip = await TransportTrip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    trip.driverId = driver._id;
    trip.driverName = driver.name;
    trip.vehicle = `${driver.vehicleType} (${driver.vehicleNumber})`;
    trip.driverAcceptance = 'Pending';
    trip.tripStatus = 'Assigned';
    await trip.save();

    res.status(200).json({
      success: true,
      message: `Assigned driver ${driver.name} to trip`,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};
