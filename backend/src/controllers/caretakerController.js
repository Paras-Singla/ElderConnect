import { CaretakerProfile, Group, AuditLog } from '../models/index.js';

// @desc    Get all caretakers
// @route   GET /api/caretakers
// @access  Public / Private
export const getCaretakers = async (req, res, next) => {
  try {
    const { verificationStatus, locality } = req.query;
    const query = {};

    if (verificationStatus) query.verificationStatus = verificationStatus;
    if (locality) query.assignedLocality = locality;

    const caretakers = await CaretakerProfile.find(query).sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: caretakers.length,
      data: caretakers,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get available approved caretakers
// @route   GET /api/caretakers/available
// @access  Private
export const getAvailableCaretakers = async (req, res, next) => {
  try {
    const caretakers = await CaretakerProfile.find({
      verificationStatus: 'Approved',
      availability: 'Available',
    }).sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: caretakers.length,
      data: caretakers,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single caretaker by ID
// @route   GET /api/caretakers/:id
// @access  Public / Private
export const getCaretakerById = async (req, res, next) => {
  try {
    const caretaker = await CaretakerProfile.findById(req.params.id);
    if (!caretaker) {
      return res.status(404).json({ success: false, message: 'Caretaker profile not found' });
    }

    res.status(200).json({
      success: true,
      data: caretaker,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get groups assigned to the currently logged in caretaker
// @route   GET /api/caretaker/assigned-groups
// @access  Private/Caretaker
export const getAssignedGroups = async (req, res, next) => {
  try {
    const profile = await CaretakerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Caretaker profile not found' });
    }

    const groups = await Group.find({ caretakerId: profile._id });

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Caretaker application / document submission
// @route   POST /api/caretakers/apply
// @access  Private
export const applyCaretaker = async (req, res, next) => {
  try {
    const { experienceYears, qualifications, firstAidCert, elderCareTraining, languages, locality } = req.body;

    let profile = await CaretakerProfile.findOne({ userId: req.user._id });

    if (profile) {
      profile.experienceYears = Number(experienceYears) || profile.experienceYears;
      profile.qualifications = qualifications || profile.qualifications;
      profile.firstAidCert = firstAidCert || profile.firstAidCert;
      profile.elderCareTraining = elderCareTraining || profile.elderCareTraining;
      if (languages) profile.languages = languages;
      if (locality) profile.assignedLocality = locality;
      profile.verificationStatus = 'Under Review';
      await profile.save();
    } else {
      profile = await CaretakerProfile.create({
        userId: req.user._id,
        name: req.user.name,
        staffId: `EC-STF-${Math.floor(200 + Math.random() * 700)}`,
        phone: req.user.phone,
        email: req.user.email,
        experienceYears: Number(experienceYears) || 2,
        qualifications: qualifications || 'First Aid Certified',
        firstAidCert: firstAidCert || 'First-Aid Certificate',
        elderCareTraining: elderCareTraining || 'Elder Care Training',
        languages: languages || ['English', 'Hindi'],
        assignedLocality: locality || req.user.neighborhood,
        verificationStatus: 'Under Review',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Caretaker verification application submitted for admin review',
      data: profile,
    });
  } catch (err) {
    next(err);
  }
};
