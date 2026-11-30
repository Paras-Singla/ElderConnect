import mongoose from 'mongoose';

const CaretakerProfileSchema = new mongoose.Schema(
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
    staffId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    neighborhood: {
      type: String,
      default: 'Model Town',
      index: true,
    },
    experienceYears: {
      type: Number,
      required: true,
      default: 3,
    },
    qualifications: {
      type: String,
      required: true,
    },
    languages: {
      type: [String],
      default: ['English', 'Hindi', 'Punjabi'],
    },
    firstAidCert: {
      type: String,
      required: true,
    },
    elderCareTraining: {
      type: String,
      required: true,
    },
    backgroundStatus: {
      type: String,
      default: 'Police & NGO Verified',
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    badges: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    completedTrips: {
      type: Number,
      default: 0,
    },
    assignedLocality: {
      type: String,
      default: 'Model Town',
    },
    availability: {
      type: String,
      enum: ['Available', 'On Trip', 'Unavailable'],
      default: 'Available',
    },
    documents: [
      {
        name: String,
        status: { type: String, enum: ['Submitted', 'Verified', 'Rejected'], default: 'Submitted' },
        url: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const CaretakerProfile = mongoose.model('CaretakerProfile', CaretakerProfileSchema);
