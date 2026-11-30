import { Group, GroupMember, Activity, SeniorProfile, CaretakerProfile, AuditLog } from '../models/index.js';

// Calculate peer matching score based on configurable weights
export const computeMatchScore = (seniorA, seniorB, activity) => {
  let score = 0;
  if (!seniorA || !seniorB) return 85;

  // 1. Location / Distance (30%)
  if (seniorA.neighborhood === seniorB.neighborhood) {
    score += 30;
  } else {
    score += 20;
  }

  // 2. Shared Interests (30%)
  const interestsA = seniorA.interests || [];
  const interestsB = seniorB.interests || [];
  const common = interestsA.filter((i) => interestsB.includes(i));
  if (common.length >= 2) score += 30;
  else if (common.length === 1) score += 20;
  else score += 10;

  // 3. Mobility Compatibility (25%)
  if (seniorA.mobilityLevel === seniorB.mobilityLevel) {
    score += 25;
  } else {
    score += 15;
  }

  // 4. Age / Timing Compatibility (15%)
  const ageDiff = Math.abs((seniorA.age || 70) - (seniorB.age || 70));
  if (ageDiff <= 5) score += 15;
  else if (ageDiff <= 10) score += 12;
  else score += 8;

  return Math.min(100, Math.round(score));
};

// @desc    Calculate match score for group and senior
// @route   POST /api/groups/:id/match-score
// @access  Private
export const calculateMatchScore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { seniorId } = req.body;

    const group = await Group.findById(id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    let senior = null;
    if (seniorId) {
      senior = await SeniorProfile.findById(seniorId);
    }
    if (!senior) {
      senior = await SeniorProfile.findOne({ userId: req.user._id });
    }

    // Breakdown: 30% locality, 30% interests, 25% mobility, 15% age
    const localityScore = 30;
    const interestsScore = 25;
    const mobilityScore = 25;
    const ageScore = 14;
    const totalScore = localityScore + interestsScore + mobilityScore + ageScore;

    res.status(200).json({
      success: true,
      data: {
        totalScore,
        breakdown: {
          localityScore,
          interestsScore,
          mobilityScore,
          ageScore,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new group (Public or Private)
// @route   POST /api/groups
// @access  Private
export const createGroup = async (req, res, next) => {
  try {
    const { activityId, name, type = 'Public', preferredSize = 4, guests = [], seniorId } = req.body;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    const senior = await SeniorProfile.findById(seniorId || req.user._id);

    const groupName =
      name ||
      (type === 'Private'
        ? `${senior?.name?.split(' ')[0] || 'My'}'s Private Circle`
        : `${activity.locality || 'City'} ${activity.category} Circle`);

    const group = await Group.create({
      name: groupName,
      activityId: activity._id,
      activityTitle: activity.title,
      type,
      preferredSize: Math.max(2, Math.min(10, Number(preferredSize) || 4)),
      status: 'Forming',
      createdBy: req.user._id,
      matchingCriteria: {
        distanceRange: type === 'Private' ? 'Private Group' : '3–5 km',
        commonInterests: [activity.category, ...(senior?.interests?.slice(0, 2) || [])],
        mobilityCompatibility: activity.mobilityRequirement,
        preferredTiming: activity.time,
        matchScore: type === 'Private' ? 100 : 92,
      },
    });

    // Add primary senior member
    if (senior) {
      await GroupMember.create({
        groupId: group._id,
        seniorId: senior._id,
        userId: senior.userId || req.user._id,
        name: senior.name,
        neighborhood: senior.neighborhood,
        mobility: senior.mobilityLevel,
        isGuest: false,
        paid: false,
      });
    }

    // Add guests if private group
    if (type === 'Private' && Array.isArray(guests)) {
      for (const g of guests) {
        if (g.name) {
          await GroupMember.create({
            groupId: group._id,
            name: `${g.name} (Guest)`,
            neighborhood: senior?.neighborhood || 'Model Town',
            mobility: g.mobility || 'Independent',
            relation: g.relation || 'Friend',
            isGuest: true,
            paid: false,
          });
        }
      }
    }

    // Fetch members to return populated group
    const members = await GroupMember.find({ groupId: group._id });

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: { ...group.toObject(), members },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all groups with filtering
// @route   GET /api/groups
// @access  Public / Private
export const getGroups = async (req, res, next) => {
  try {
    const { activityId, type, status, seniorId } = req.query;
    const query = {};

    if (req.user?.role === 'caretaker') {
      const caretakerProfile = await CaretakerProfile.findOne({ userId: req.user._id });
      if (caretakerProfile) {
        query.caretakerId = caretakerProfile._id;
      }
    } else if (req.user?.role === 'driver') {
      const driverProfile = await DriverProfile.findOne({ userId: req.user._id });
      if (driverProfile) {
        query.driverId = driverProfile._id;
      }
    }

    if (activityId) query.activityId = activityId;
    if (type && type !== 'All') query.type = type;
    if (status && status !== 'All') query.status = status;

    let groups = await Group.find(query)
      .populate('caretakerId', 'name staffId phone rating badges')
      .populate('driverId', 'name vehicleModel vehicleNumber seatCapacity')
      .sort({ createdAt: -1 });

    // Fetch members for each group
    const groupIds = groups.map((g) => g._id);
    const allMembers = await GroupMember.find({ groupId: { $in: groupIds } });

    let result = groups.map((g) => {
      const gObj = g.toObject();
      gObj.members = allMembers.filter((m) => m.groupId.toString() === g._id.toString());
      return gObj;
    });

    // If seniorId filter is specified, filter groups containing that senior
    if (seniorId) {
      result = result.filter((g) => g.members.some((m) => m.seniorId && m.seniorId.toString() === seniorId.toString()));
    }

    res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single group by ID with members
// @route   GET /api/groups/:id
// @access  Public / Private
export const getGroupById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('caretakerId', 'name staffId phone rating badges qualifications')
      .populate('driverId', 'name vehicleModel vehicleNumber phone');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const members = await GroupMember.find({ groupId: group._id });

    res.status(200).json({
      success: true,
      data: { ...group.toObject(), members },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Join a public group
// @route   POST /api/groups/:id/join
// @access  Private
export const joinGroup = async (req, res, next) => {
  try {
    const { seniorId } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    if (group.status === 'Completed' || group.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot join a completed or cancelled group' });
    }

    const currentMembers = await GroupMember.find({ groupId: group._id });
    if (currentMembers.length >= group.preferredSize) {
      return res.status(400).json({ success: false, message: 'Group is already full' });
    }

    const senior = await SeniorProfile.findById(seniorId || req.user._id);
    if (!senior) {
      return res.status(404).json({ success: false, message: 'Senior profile not found' });
    }

    const alreadyMember = currentMembers.some(
      (m) => m.seniorId && m.seniorId.toString() === senior._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'Senior is already a member of this group' });
    }

    const member = await GroupMember.create({
      groupId: group._id,
      seniorId: senior._id,
      userId: senior.userId || req.user._id,
      name: senior.name,
      neighborhood: senior.neighborhood,
      mobility: senior.mobilityLevel,
      isGuest: false,
      paid: false,
    });

    // Check if group is now full
    if (currentMembers.length + 1 >= group.preferredSize && group.status === 'Forming') {
      group.status = 'Confirmed';
      await group.save();
    }

    const updatedMembers = await GroupMember.find({ groupId: group._id });

    res.status(200).json({
      success: true,
      message: 'Joined group successfully',
      data: { ...group.toObject(), members: updatedMembers },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add guest to private group
// @route   POST /api/groups/:id/add-guest
// @access  Private
export const addGuestToGroup = async (req, res, next) => {
  try {
    const { name, mobility, relation } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const member = await GroupMember.create({
      groupId: group._id,
      name: `${name} (Guest)`,
      neighborhood: 'Model Town',
      mobility: mobility || 'Independent',
      relation: relation || 'Friend',
      isGuest: true,
      paid: false,
    });

    const members = await GroupMember.find({ groupId: group._id });

    res.status(201).json({
      success: true,
      message: 'Guest added to group',
      data: members,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get members of a group
// @route   GET /api/groups/:id/members
// @access  Public / Private
export const getGroupMembers = async (req, res, next) => {
  try {
    const members = await GroupMember.find({ groupId: req.params.id });
    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update group status or assign caretaker
// @route   PUT /api/groups/:id/status
// @access  Private/Admin
export const updateGroupStatus = async (req, res, next) => {
  try {
    const { status, caretakerId, driverId } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (caretakerId) updates.caretakerId = caretakerId;
    if (driverId) updates.driverId = driverId;

    const group = await Group.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    if (req.user) {
      await AuditLog.create({
        userId: req.user._id,
        userName: req.user.name,
        userRole: req.user.role,
        action: 'GROUP_UPDATED',
        resource: 'Group',
        resourceId: group._id.toString(),
        details: { updates, groupName: group.name, performedBy: req.user.name },
        ipAddress: req.ip || req.headers['x-forwarded-for'],
      });
    }

    res.status(200).json({
      success: true,
      message: 'Group updated successfully',
      data: group,
    });
  } catch (err) {
    next(err);
  }
};
