import mongoose from 'mongoose';

const DriverProfileSchema = new mongoose.Schema(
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
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    experienceYears: {
      type: Number,
      required: true,
      default: 5,
    },
    licenceNumber: {
      type: String,
      required: true,
    },
    licenceExpiry: {
      type: String,
      default: '2029-12-31',
    },
    vehicleType: {
      type: String,
      default: 'Van',
    },
    vehicleModel: {
      type: String,
      required: true,
      default: 'Accessible Senior Comfort Van',
    },
    vehicleNumber: {
      type: String,
      required: true,
    },
    wheelchairRamp: {
      type: Boolean,
      default: false,
    },
    seatCapacity: {
      type: Number,
      required: true,
      default: 6,
    },
    assignedLocality: {
      type: String,
      default: 'Model Town',
      index: true,
    },
    availability: {
      type: String,
      enum: ['Available', 'On Trip', 'Unavailable'],
      default: 'Available',
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Verified',
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    tripHistoryCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const DriverProfile = mongoose.model('DriverProfile', DriverProfileSchema);
