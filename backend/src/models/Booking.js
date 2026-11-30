import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    receiptId: {
      type: String,
      default: null,
      index: true,
    },
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SeniorProfile',
      required: true,
      index: true,
    },
    seniorName: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bookedByRole: {
      type: String,
      enum: ['senior', 'family', 'admin'],
      required: true,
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
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    venue: {
      type: String,
      required: true,
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      index: true,
    },
    groupName: {
      type: String,
      default: 'General Group',
    },
    groupType: {
      type: String,
      enum: ['Public', 'Private'],
      default: 'Public',
    },
    seatsBooked: {
      type: Number,
      default: 1,
      min: 1,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMode: {
      type: String,
      default: 'UPI',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Processing', 'Paid', 'Failed', 'Refund Initiated', 'Refunded'],
      default: 'Pending',
      index: true,
    },
    bookingStatus: {
      type: String,
      enum: ['Seat Held', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Seat Held',
      index: true,
    },
    caretakerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CaretakerProfile',
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TransportTrip',
    },
    cancellationReason: {
      type: String,
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const Booking = mongoose.model('Booking', BookingSchema);
