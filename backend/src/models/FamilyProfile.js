import mongoose from 'mongoose';

const FamilyProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    relationship: {
      type: String,
      required: true,
      default: 'Daughter / Son',
    },
    linkedSeniorIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SeniorProfile',
      },
    ],
    consentStatus: {
      type: String,
      enum: ['Consent Granted', 'Pending Consent', 'Revoked'],
      default: 'Consent Granted',
    },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

export const FamilyProfile = mongoose.model('FamilyProfile', FamilyProfileSchema);
