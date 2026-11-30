import { FamilyProfile, SeniorProfile, ConsentRecord, AuditLog } from '../models/index.js';
import { maskGovId } from './authController.js';

// @desc    Get all seniors linked to current family member
// @route   GET /api/family/linked-seniors
// @access  Private/Family
export const getLinkedSeniors = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ userId: req.user._id });
    const linkedIds = family?.linkedSeniorIds || [];

    // Also include any senior where familyUserId equals req.user._id
    const seniors = await SeniorProfile.find({
      $or: [{ _id: { $in: linkedIds } }, { familyUserId: req.user._id }],
    });

    res.status(200).json({
      success: true,
      count: seniors.length,
      data: seniors,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create and link a senior profile on behalf of family
// @route   POST /api/family/link-senior
// @access  Private/Family
export const linkSenior = async (req, res, next) => {
  try {
    const {
      name,
      age,
      phone,
      address,
      neighborhood,
      mobilityLevel,
      medicalConditions,
      allergies,
      govId,
      consentRecorded,
    } = req.body;

    if (!consentRecorded) {
      return res.status(400).json({
        success: false,
        message: 'Senior explicit consent must be recorded before creating a linked profile',
      });
    }

    const maskedIdRef = maskGovId(govId);

    const senior = await SeniorProfile.create({
      familyUserId: req.user._id,
      name,
      age: Number(age) || 70,
      phone,
      address,
      neighborhood: neighborhood || 'Model Town',
      mobilityLevel: mobilityLevel || 'Independent',
      medicalConditions: medicalConditions || 'None reported',
      allergies: allergies || 'None',
      maskedIdRef,
      verificationStatus: 'Verified',
      consent: {
        familyConsentRecorded: true,
        shareMedicalWithCaretaker: true,
        shareMedStatusWithFamily: true,
        shareLocationDuringTrip: true,
        familyCanBook: true,
      },
    });

    // Update family profile linked IDs
    await FamilyProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $addToSet: { linkedSeniorIds: senior._id } },
      { upsert: true }
    );

    // Record formal consent audit
    await ConsentRecord.create({
      seniorId: senior._id,
      familyUserId: req.user._id,
      consentType: 'family_profile_management',
      granted: true,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(201).json({
      success: true,
      message: 'Senior profile successfully created and linked with verified consent',
      data: senior,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update consent preferences for a linked senior
// @route   PUT /api/family/consent
// @access  Private
export const updateConsent = async (req, res, next) => {
  try {
    const { seniorId, consentType, granted } = req.body;

    const senior = await SeniorProfile.findById(seniorId);
    if (!senior) {
      return res.status(404).json({ success: false, message: 'Senior profile not found' });
    }

    if (consentType && senior.consent[consentType] !== undefined) {
      senior.consent[consentType] = Boolean(granted);
      await senior.save();
    }

    await ConsentRecord.create({
      seniorId: senior._id,
      familyUserId: req.user._id,
      consentType: consentType || 'general_consent_update',
      granted: Boolean(granted),
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Consent settings updated successfully',
      data: senior.consent,
    });
  } catch (err) {
    next(err);
  }
};
