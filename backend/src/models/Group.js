import mongoose from 'mongoose';

const GroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    activityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Activity',
      required: true,
      index: true,
    },
    activityTitle: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['Public', 'Private'],
      default: 'Public',
      index: true,
    },
    preferredSize: {
      type: Number,
      default: 4,
      min: 2,
      max: 10,
    },
    status: {
      type: String,
      enum: ['Forming', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Forming',
      index: true,
    },
    caretakerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CaretakerProfile',
      index: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DriverProfile',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    matchingCriteria: {
      distanceRange: { type: String, default: '3–5 km' },
      commonInterests: { type: [String], default: [] },
      mobilityCompatibility: { type: String, default: 'Compatible' },
      preferredTiming: { type: String, default: 'Morning' },
      matchScore: { type: Number, default: 92 },
    },
  },
  {
    timestamps: true,
  }
);

export const Group = mongoose.model('Group', GroupSchema);
