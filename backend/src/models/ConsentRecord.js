import mongoose from 'mongoose';

const ConsentRecordSchema = new mongoose.Schema(
  {
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SeniorProfile',
      required: true,
      index: true,
    },
    familyUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    consentType: {
      type: String,
      required: true,
      enum: [
        'family_profile_management',
        'share_medical_with_caretaker',
        'share_med_status_with_family',
        'share_location_during_trip',
        'family_activity_booking',
      ],
    },
    granted: {
      type: Boolean,
      default: true,
    },
    grantedAt: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },
  },
  {
    timestamps: true,
  }
);

export const ConsentRecord = mongoose.model('ConsentRecord', ConsentRecordSchema);
