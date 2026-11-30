import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
    },
    senderRole: {
      type: String,
      enum: ['senior', 'family', 'caretaker', 'driver', 'admin'],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      default: () =>
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    imageTag: {
      type: String,
      default: null,
    },
    imageUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Message = mongoose.model('Message', MessageSchema);
