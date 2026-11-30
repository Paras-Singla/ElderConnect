import { User, SeniorProfile, FamilyProfile, CaretakerProfile, DriverProfile, AuditLog } from '../models/index.js';
import { sendTokenResponse, verifyRefreshToken } from '../utils/token.js';

// Helper to mask ID
export const maskGovId = (idStr) => {
  if (!idStr) return 'XXXX-XXXX-0000';
  const clean = idStr.replace(/\D/g, '');
  const last4 = clean.slice(-4).padStart(4, '0');
  return `XXXX-XXXX-${last4}`;
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      mobile,
      password,
      role,
      neighborhood,
      locality,
      govId,
      // Senior specific
      age,
      gender,
      mobilityLevel,
      address,
      emergencyContactName,
      emergencyContactPhone,
      medicalConditions,
      interests,
      // Family specific
      relationship,
      // Caretaker specific
      experienceYears,
      qualifications,
      firstAidCert,
      elderCareTraining,
      // Driver specific
      licenceNumber,
      vehicleModel,
      vehicleNumber,
      wheelchairRamp,
      seatCapacity,
    } = req.body;

    // Reject public admin registration
    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Public administrator registration is disabled. Administrator accounts must be created using the secure bootstrap CLI.',
      });
    }

    const finalPhone = (phone || mobile || '').trim();
    const finalNeighborhood = neighborhood || locality || 'Model Town';

    if (!finalPhone) {
      return res.status(400).json({
        success: false,
        message: 'Mobile/phone number is required',
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { phone: finalPhone }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email or mobile number already exists',
      });
    }

    const maskedIdRef = maskGovId(govId);
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone: finalPhone,
      password,
      role,
      neighborhood: finalNeighborhood,
      avatarInitials: initials || 'EC',
      maskedIdRef,
      verificationStatus: (role === 'caretaker' || role === 'driver') ? 'Pending' : 'Verified',
      active: true,
    });

    let profile = null;

    // Create corresponding unique role profile
    if (role === 'senior') {
      profile = await SeniorProfile.create({
        userId: user._id,
        name: user.name,
        age: Number(age) || 68,
        gender: gender || 'Prefer not to say',
        phone: user.phone,
        address: address || `${user.neighborhood}, Patiala`,
        neighborhood: user.neighborhood,
        mobilityLevel: mobilityLevel || 'Independent',
        medicalConditions: medicalConditions || 'None reported',
        interests: Array.isArray(interests) && interests.length ? interests : ['Park Walk', 'Reading'],
        emergencyContactName: emergencyContactName || 'Family Guardian',
        emergencyContactPhone: emergencyContactPhone || '',
        verificationStatus: 'Verified',
        maskedIdRef,
      });
    } else if (role === 'family') {
      profile = await FamilyProfile.create({
        userId: user._id,
        name: user.name,
        relationship: relationship || 'Family Guardian',
        linkedSeniorIds: [],
        consentStatus: 'Pending Consent',
      });
    } else if (role === 'caretaker') {
      profile = await CaretakerProfile.create({
        userId: user._id,
        name: user.name,
        staffId: `EC-STF-${Math.floor(200 + Math.random() * 700)}`,
        phone: user.phone,
        email: user.email,
        neighborhood: user.neighborhood,
        experienceYears: Number(experienceYears) || 1,
        qualifications: qualifications || 'Elder Care Professional',
        firstAidCert: firstAidCert || 'First-Aid Certificate Submitted',
        elderCareTraining: elderCareTraining || 'Geriatric Care Trained',
        verificationStatus: 'Pending',
        documents: [
          { name: `Government ID (${maskedIdRef})`, status: 'Submitted' },
          { name: firstAidCert || 'First Aid Certificate', status: 'Submitted' },
        ],
      });
    } else if (role === 'driver') {
      profile = await DriverProfile.create({
        userId: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        experienceYears: Number(experienceYears) || 3,
        licenceNumber: licenceNumber || 'Pending Document Verification',
        vehicleModel: vehicleModel || 'Accessible Transit Vehicle',
        vehicleNumber: vehicleNumber || 'Pending',
        wheelchairRamp: Boolean(wheelchairRamp),
        seatCapacity: Number(seatCapacity) || 4,
        assignedLocality: user.neighborhood,
        verificationStatus: 'Pending',
      });
    }

    await AuditLog.create({
      userId: user._id,
      userRole: user.role,
      action: 'USER_REGISTERED',
      resource: 'User',
      resourceId: user._id.toString(),
      status: 'SUCCESS',
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    sendTokenResponse(user, 201, res, 'Registration successful', profile);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginId = (identifier || email || phone || '').trim().toLowerCase();

    if (!loginId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email or mobile number',
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your password',
      });
    }

    const cleanDigits = loginId.replace(/\D/g, '');
    const flexiblePhoneRegex = cleanDigits.length >= 10
      ? new RegExp(cleanDigits.slice(-10).split('').join('\\s*[-]?\\s*'))
      : null;

    const query = {
      $or: [
        { email: loginId },
        { phone: loginId },
        ...(flexiblePhoneRegex ? [{ phone: flexiblePhoneRegex }] : []),
      ],
    };

    const user = await User.findOne(query).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    if (!user.active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated by the NGO administrator',
      });
    }

    // Verify database password hash using bcrypt
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Password does not match.',
      });
    }

    // Fetch user's role-specific profile
    let profile = null;
    if (user.role === 'senior') {
      profile = await SeniorProfile.findOne({ userId: user._id });
    } else if (user.role === 'family') {
      profile = await FamilyProfile.findOne({ userId: user._id }).populate('linkedSeniorIds');
    } else if (user.role === 'caretaker') {
      profile = await CaretakerProfile.findOne({ userId: user._id });
    } else if (user.role === 'driver') {
      profile = await DriverProfile.findOne({ userId: user._id });
    }

    await AuditLog.create({
      userId: user._id,
      userRole: user.role,
      action: 'USER_LOGGED_IN',
      resource: 'User',
      resourceId: user._id.toString(),
      status: 'SUCCESS',
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    sendTokenResponse(user, 200, res, `Welcome back, ${user.name}!`, profile);
  } catch (err) {
    next(err);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
export const logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });
  res.cookie('refreshToken', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
};

// @desc    Get current logged in user & role profile
// @route   GET /api/auth/me or GET /api/users/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;

    if (user.role === 'senior') {
      profile = await SeniorProfile.findOne({ userId: user._id });
    } else if (user.role === 'family') {
      profile = await FamilyProfile.findOne({ userId: user._id }).populate('linkedSeniorIds');
    } else if (user.role === 'caretaker') {
      profile = await CaretakerProfile.findOne({ userId: user._id });
    } else if (user.role === 'driver') {
      profile = await DriverProfile.findOne({ userId: user._id });
    } else if (user.role === 'admin') {
      profile = {
        name: user.name,
        email: user.email,
        role: 'admin',
        permissions: ['all_modules', 'user_management', 'verification_approval', 'sos_console', 'analytics'],
        status: 'active',
      };
    }

    res.status(200).json({
      success: true,
      user,
      profile,
      data: {
        user,
        profile,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update current logged in user profile
// @route   PUT /api/users/me
// @access  Private
export const updateMe = async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'neighborhood', 'city', 'avatar'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot password (OTP simulator)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { identifier } = req.body;
    const loginId = (identifier || '').trim().toLowerCase();

    const user = await User.findOne({
      $or: [{ email: loginId }, { phone: loginId }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user registered with this email or mobile number',
      });
    }

    // In demo environment, return simulated OTP info
    res.status(200).json({
      success: true,
      message: 'Simulated password reset OTP sent to your registered mobile/email',
      demoOtp: '123456',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password (with simulated OTP)
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { identifier, otp, newPassword } = req.body;
    const loginId = (identifier || '').trim().toLowerCase();

    if (otp !== '123456') {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset OTP. Use simulated OTP: 123456',
      });
    }

    const user = await User.findOne({
      $or: [{ email: loginId }, { phone: loginId }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      userRole: user.role,
      action: 'PASSWORD_RESET',
      resource: 'User',
      resourceId: user._id.toString(),
      status: 'SUCCESS',
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    sendTokenResponse(user, 200, res, 'Password reset successful. You are now logged in.');
  } catch (err) {
    next(err);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token provided',
      });
    }

    const decoded = verifyRefreshToken(token);
    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token. Please log in again.',
      });
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.active) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists or has been deactivated',
      });
    }

    sendTokenResponse(user, 200, res, 'Token refreshed successfully');
  } catch (err) {
    next(err);
  }
};

// @desc    Change password (authenticated)
// @route   POST /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new passwords',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password',
      });
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    user.lastPasswordChange = new Date();
    await user.save();

    await AuditLog.create({
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'PASSWORD_CHANGED',
      resource: 'User',
      resourceId: user._id.toString(),
      status: 'SUCCESS',
      details: {
        email: user.email,
        wasInitialChange: user.mustChangePassword,
      },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    sendTokenResponse(user, 200, res, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};
