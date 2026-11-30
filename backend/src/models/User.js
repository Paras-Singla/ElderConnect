import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide full name'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide a mobile number'],
      unique: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['senior', 'family', 'caretaker', 'driver', 'admin'],
      required: [true, 'Please select a role'],
      index: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    avatarInitials: {
      type: String,
      default: 'EC',
    },
    neighborhood: {
      type: String,
      required: [true, 'Neighborhood or locality is required'],
      default: 'Model Town',
      index: true,
    },
    city: {
      type: String,
      default: 'Patiala',
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Under Review', 'Verified', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    maskedIdRef: {
      type: String,
      default: 'XXXX-XXXX-0000',
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    lastPasswordChange: {
      type: Date,
      default: null,
    },
    resetPasswordOtp: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving if modified
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password helper
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model('User', UserSchema);
