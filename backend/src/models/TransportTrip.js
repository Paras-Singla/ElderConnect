import mongoose from 'mongoose';

const StopSchema = new mongoose.Schema({
  order: { type: Number, required: true },
  seniorId: { type: mongoose.Schema.Types.ObjectId, ref: 'SeniorProfile', required: true },
  seniorName: { type: String, required: true },
  address: { type: String, required: true },
  eta: { type: String, default: '08:00 AM' },
  assistanceNote: { type: String, default: 'Standard Assistance' },
  checkInStatus: {
    type: String,
    enum: ['Waiting', 'Picked Up', 'At Venue', 'Dropped Off', 'Absent / Cancelled'],
    default: 'Waiting',
  },
  pickedUpAt: { type: String, default: null },
  arrivedVenueAt: { type: String, default: null },
  droppedOffAt: { type: String, default: null },
});

const TransportTripSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    groupName: {
      type: String,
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
      index: true,
    },
    pickupWindow: {
      type: String,
      required: true,
    },
    destination: {
      type: String,
      required: true,
    },
    caretakerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CaretakerProfile',
      index: true,
    },
    caretakerName: {
      type: String,
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DriverProfile',
      index: true,
    },
    driverName: {
      type: String,
      default: 'Assigning driver...',
    },
    vehicle: {
      type: String,
      default: 'Senior Comfort Vehicle',
    },
    driverAcceptance: {
      type: String,
      enum: ['Pending', 'Accepted', 'Declined', 'Reassigned'],
      default: 'Pending',
      index: true,
    },
    tripStatus: {
      type: String,
      enum: [
        'Requested',
        'Assigned',
        'Accepted',
        'On the Way',
        'Arrived at Pickup',
        'Passengers Picked Up',
        'Arrived at Destination',
        'Completed',
        'Cancelled',
      ],
      default: 'Requested',
      index: true,
    },
    stops: [StopSchema],
  },
  {
    timestamps: true,
  }
);

export const TransportTrip = mongoose.model('TransportTrip', TransportTripSchema);
