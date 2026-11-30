import {
  SeniorProfile,
  User,
  AuditLog,
  CaretakerProfile,
  DriverProfile,
  FamilyProfile,
  Group,
  GroupMember,
  TransportTrip,
} from '../models/index.js';

// @desc    Get all seniors with filtering
// @route   GET /api/seniors
// @access  Private
export const getSeniors = async (req, res, next) => {
  try {
    const { search, neighborhood, mobilityLevel, page = 1, limit = 50 } = req.query;
    const query = {};

    // Role-based data isolation
    if (req.user?.role === 'caretaker') {
      const caretakerProfile = await CaretakerProfile.findOne({ userId: req.user._id });
      if (caretakerProfile) {
        const myGroups = await Group.find({ caretakerId: caretakerProfile._id });
        const myGroupIds = myGroups.map((g) => g._id);
        const myMembers = await GroupMember.find({ groupId: { $in: myGroupIds } });
        const assignedSeniorIds = myMembers.map((m) => m.seniorId).filter(Boolean);
        query._id = { $in: assignedSeniorIds };
      }
    } else if (req.user?.role === 'driver') {
      const driverProfile = await DriverProfile.findOne({ userId: req.user._id });
      if (driverProfile) {
        const myTrips = await TransportTrip.find({ driverId: driverProfile._id });
        const assignedSeniorIds = myTrips.flatMap((t) => t.stops?.map((s) => s.seniorId) || []).filter(Boolean);
        query._id = { $in: assignedSeniorIds };
      }
    } else if (req.user?.role === 'family') {
      const familyProfile = await FamilyProfile.findOne({ userId: req.user._id });
      const linkedIds = familyProfile?.linkedSeniorIds || [];
      query.$or = [{ _id: { $in: linkedIds } }, { familyUserId: req.user._id }];
    } else if (req.user?.role === 'senior') {
      query.userId = req.user._id;
    }

    if (neighborhood && neighborhood !== 'All') {
      query.neighborhood = neighborhood;
    }
    if (mobilityLevel && mobilityLevel !== 'All') {
      query.mobilityLevel = mobilityLevel;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { neighborhood: { $regex: search, $options: 'i' } },
        { interests: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await SeniorProfile.countDocuments(query);
    const seniors = await SeniorProfile.find(query).sort({ name: 1 }).skip(skip).limit(Number(limit));

    res.status(200).json({
      success: true,
      count: seniors.length,
      total,
      data: seniors,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single senior by ID
// @route   GET /api/seniors/:id
// @access  Private
export const getSeniorById = async (req, res, next) => {
  try {
    const senior = await SeniorProfile.findById(req.params.id);
    if (!senior) {
      return res.status(404).json({ success: false, message: 'Senior profile not found' });
    }

    // Role-based privacy filter
    const seniorObj = senior.toObject();

    // Drivers should only receive transportation-related information
    if (req.user.role === 'driver') {
      delete seniorObj.medicalConditions;
      delete seniorObj.allergies;
      delete seniorObj.doctorName;
      delete seniorObj.doctorPhone;
    }

    // Caretakers can see medical conditions only if senior has consented
    if (req.user.role === 'caretaker' && !senior.consent?.shareMedicalWithCaretaker) {
      seniorObj.medicalConditions = 'Restricted by senior consent';
      seniorObj.allergies = 'Restricted by senior consent';
    }

    res.status(200).json({
      success: true,
      data: seniorObj,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a senior profile
// @route   POST /api/seniors
// @access  Private
export const createSenior = async (req, res, next) => {
  try {
    const senior = await SeniorProfile.create({
      ...req.body,
      userId: req.body.userId || req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Senior profile created successfully',
      data: senior,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update senior profile
// @route   PUT /api/seniors/:id
// @access  Private
export const updateSenior = async (req, res, next) => {
  try {
    let senior = await SeniorProfile.findById(req.params.id);
    if (!senior) {
      return res.status(404).json({ success: false, message: 'Senior profile not found' });
    }

    // Authorization: only the senior themselves, linked family with consent, or admin can update
    const isOwner = senior.userId && senior.userId.toString() === req.user._id.toString();
    const isLinkedFamily = req.user.role === 'family' && senior.familyUserId && senior.familyUserId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isLinkedFamily && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this senior profile',
      });
    }

    // Prevent overwriting sensitive fields unless admin
    const updates = { ...req.body };
    if (!isAdmin) {
      delete updates.userId;
      delete updates.verificationStatus;
    }

    senior = await SeniorProfile.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    await AuditLog.create({
      userId: req.user._id,
      userRole: req.user.role,
      action: 'SENIOR_PROFILE_UPDATED',
      resource: 'SeniorProfile',
      resourceId: senior._id.toString(),
      status: 'SUCCESS',
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Senior profile updated successfully',
      data: senior,
    });
  } catch (err) {
    next(err);
  }
};
