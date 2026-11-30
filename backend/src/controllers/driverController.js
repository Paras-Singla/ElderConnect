import { DriverProfile, TransportTrip } from '../models/index.js';

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private
export const getDrivers = async (req, res, next) => {
  try {
    const { locality, availability, wheelchairRamp } = req.query;
    const query = {};

    if (locality) query.assignedLocality = locality;
    if (availability) query.availability = availability;
    if (wheelchairRamp !== undefined) query.wheelchairRamp = wheelchairRamp === 'true';

    const drivers = await DriverProfile.find(query).sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single driver by ID
// @route   GET /api/drivers/:id
// @access  Private
export const getDriverById = async (req, res, next) => {
  try {
    const driver = await DriverProfile.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    res.status(200).json({
      success: true,
      data: driver,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get trips assigned to the currently logged in driver
// @route   GET /api/driver/assigned-trips
// @access  Private/Driver
export const getDriverTrips = async (req, res, next) => {
  try {
    const profile = await DriverProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    const trips = await TransportTrip.find({ driverId: profile._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (err) {
    next(err);
  }
};
