import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    targetRoles: {
      type: [String],
      default: ['senior', 'family', 'caretaker', 'driver', 'admin'],
      index: true,
    },
    recipientUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        'activity',
        'booking',
        'payment',
        'caretaker',
        'transport',
        'medication',
        'sos',
        'verification',
        'chat',
        'pickup',
        'system',
      ],
      default: 'system',
      index: true,
    },
    time: {
      type: String,
      default: () =>
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Notification = mongoose.model('Notification', NotificationSchema);
