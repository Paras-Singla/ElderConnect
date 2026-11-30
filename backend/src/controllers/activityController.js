import { Activity, AuditLog, Notification } from '../models/index.js';
import { getIO } from '../config/socket.js';

// @desc    Get all activities with filtering & pagination
// @route   GET /api/activities
// @access  Public
export const getActivities = async (req, res, next) => {
  try {
    const {
      search,
      category,
      locality,
      mobilityRequirement,
      maxPrice,
      date,
      status,
      page = 1,
      limit = 50,
      sortBy = 'date',
      sortOrder = 'asc',
    } = req.query;

    const query = {};

    // By default public sees Published
    if (status && status !== 'All') {
      query.status = status;
    } else if (!req.user || req.user.role !== 'admin') {
      query.status = 'Published';
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (locality && locality !== 'All') {
      query.$or = [{ locality }, { location: locality }];
    }

    if (mobilityRequirement && mobilityRequirement !== 'All') {
      query.mobilityRequirement = mobilityRequirement;
    }

    if (date) {
      query.date = date;
    }

    if (maxPrice) {
      query.price = { $lte: Number(maxPrice) };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Activity.countDocuments(query);
    const activities = await Activity.find(query).sort(sortOptions).skip(skip).limit(Number(limit));

    res.status(200).json({
      success: true,
      count: activities.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: activities,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single activity by ID
// @route   GET /api/activities/:id
// @access  Public
export const getActivityById = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    res.status(200).json({
      success: true,
      data: activity,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new activity
// @route   POST /api/activities
// @access  Private/Admin
export const createActivity = async (req, res, next) => {
  try {
    const activity = await Activity.create({
      ...req.body,
      createdBy: req.user._id,
      bookedSeats: 0,
    });

    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'ACTIVITY_CREATED',
      resource: 'Activity',
      resourceId: activity._id.toString(),
      details: { title: activity.title, date: activity.date, performedBy: req.user.name },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    // Notify seniors & families of new activity
    const notif = await Notification.create({
      targetRoles: ['senior', 'family'],
      title: 'New Activity Published Nearby',
      message: `${activity.title} on ${activity.date} at ${activity.venue} (₹${activity.price}).`,
      type: 'activity',
    });

    getIO().emit('notification', notif);

    res.status(201).json({
      success: true,
      message: 'Activity published successfully',
      data: activity,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update activity
// @route   PUT /api/activities/:id
// @access  Private/Admin
export const updateActivity = async (req, res, next) => {
  try {
    let activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    activity = await Activity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'ACTIVITY_UPDATED',
      resource: 'Activity',
      resourceId: activity._id.toString(),
      details: { ...req.body, performedBy: req.user.name },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Activity updated successfully',
      data: activity,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private/Admin
export const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    await activity.deleteOne();

    await AuditLog.create({
      userId: req.user._id,
      userRole: req.user.role,
      action: 'ACTIVITY_DELETED',
      resource: 'Activity',
      resourceId: req.params.id,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Activity deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get featured activities
// @route   GET /api/activities/featured
// @access  Public
export const getFeaturedActivities = async (req, res, next) => {
  try {
    const featured = await Activity.find({ status: 'Published' }).limit(6).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: featured.length,
      data: featured,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get activity categories
// @route   GET /api/activities/categories
// @access  Public
export const getCategories = async (req, res, next) => {
  try {
    const categories = [
      'Temple Visit',
      'Morning Park Walk',
      'Pottery Workshop',
      'Knitting and Craft Workshop',
      'Yoga and Meditation',
      'Painting Workshop',
      'Cultural Music Evening',
      'Gardening Session',
      'Cooking Workshop',
      'Museum Visit',
      'Spiritual Gathering',
      'Indoor Games and Chess',
      'Community Picnic',
    ];

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Search activities
// @route   GET /api/activities/search
// @access  Public
export const searchActivities = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const activities = await Activity.find({
      status: 'Published',
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { locality: { $regex: q, $options: 'i' } },
      ],
    }).limit(20);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (err) {
    next(err);
  }
};
