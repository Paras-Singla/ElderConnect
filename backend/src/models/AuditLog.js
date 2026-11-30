import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    userName: {
      type: String,
      default: '',
    },
    userRole: {
      type: String,
      default: 'system',
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    resource: {
      type: String,
      default: function () {
        return this.entity || 'General';
      },
      index: true,
    },
    resourceId: {
      type: String,
      default: function () {
        return this.entityId ? this.entityId.toString() : '';
      },
    },
    entity: {
      type: String,
      default: '',
    },
    entityId: {
      type: mongoose.Schema.Types.Mixed,
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'DENIED', 'FAILURE'],
      default: 'SUCCESS',
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const AuditLog = mongoose.model('AuditLog', AuditLogSchema);
