import mongoose from 'mongoose';

const GroupMemberSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SeniorProfile',
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    neighborhood: {
      type: String,
      default: 'Model Town',
    },
    mobility: {
      type: String,
      default: 'Independent',
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    relation: {
      type: String,
      default: '',
    },
    paid: {
      type: Boolean,
      default: false,
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate senior in same group (if not guest)
GroupMemberSchema.index({ groupId: 1, seniorId: 1 }, { unique: true, partialFilterExpression: { isGuest: false } });

export const GroupMember = mongoose.model('GroupMember', GroupMemberSchema);
