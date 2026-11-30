import { User, SeniorProfile, FamilyProfile, CaretakerProfile, DriverProfile, AuditLog } from '../models/index.js';

// @desc    Get all users with search, role filter & pagination
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const { role, search, active, page = 1, limit = 50 } = req.query;
    const query = {};

    if (role && role !== 'All') {
      query.role = role;
    }
    if (active !== undefined) {
      query.active = active === 'true';
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { neighborhood: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'senior') profile = await SeniorProfile.findOne({ userId: user._id });
    if (user.role === 'family') profile = await FamilyProfile.findOne({ userId: user._id }).populate('linkedSeniorIds');
    if (user.role === 'caretaker') profile = await CaretakerProfile.findOne({ userId: user._id });
    if (user.role === 'driver') profile = await DriverProfile.findOne({ userId: user._id });

    res.status(200).json({
      success: true,
      data: { user, profile },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle user active status or update role/verification
// @route   PUT /api/users/:id/status
// @access  Private/Admin
export const updateUserStatus = async (req, res, next) => {
  try {
    const { active, verificationStatus } = req.body;
    const updates = {};
    if (active !== undefined) updates.active = active;
    if (verificationStatus) updates.verificationStatus = verificationStatus;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'USER_STATUS_UPDATED',
      resource: 'User',
      resourceId: user._id.toString(),
      details: { ...updates, performedBy: req.user.name },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'User status updated successfully',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};
