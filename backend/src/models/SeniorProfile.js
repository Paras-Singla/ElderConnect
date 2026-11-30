import mongoose from 'mongoose';

const SeniorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    familyUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 50,
      max: 110,
    },
    dob: {
      type: String,
      default: '1956-01-01',
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      default: 'Prefer not to say',
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    neighborhood: {
      type: String,
      required: true,
      index: true,
    },
    distanceKm: {
      type: Number,
      default: 2.5,
    },
    bloodGroup: {
      type: String,
      default: 'O+',
    },
    mobilityLevel: {
      type: String,
      enum: ['Independent', 'Walking Stick', 'Wheelchair Friendly'],
      required: true,
      default: 'Independent',
      index: true,
    },
    preferredTiming: {
      type: String,
      default: 'Morning (7:00 AM - 11:00 AM)',
    },
    interests: {
      type: [String],
      default: ['Park Walk', 'Temple Visit'],
      index: true,
    },
    medicalConditions: {
      type: String,
      default: 'None reported',
    },
    allergies: {
      type: String,
      default: 'None known',
    },
    doctorName: {
      type: String,
      default: 'Dr. Arvind Malhotra',
    },
    doctorPhone: {
      type: String,
      default: '+91 98140 11223',
    },
    emergencyContactName: {
      type: String,
      default: 'Family Guardian',
    },
    emergencyContactPhone: {
      type: String,
      default: '+91 98765 43211',
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Under Review', 'Verified', 'Rejected'],
      default: 'Verified',
    },
    maskedIdRef: {
      type: String,
      default: 'XXXX-XXXX-4821',
    },
    consent: {
      familyConsentRecorded: { type: Boolean, default: true },
      shareMedicalWithCaretaker: { type: Boolean, default: true },
      shareMedStatusWithFamily: { type: Boolean, default: true },
      shareLocationDuringTrip: { type: Boolean, default: true },
      familyCanBook: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

export const SeniorProfile = mongoose.model('SeniorProfile', SeniorProfileSchema);
