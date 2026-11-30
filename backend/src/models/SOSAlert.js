import mongoose from 'mongoose';

const SOSAlertSchema = new mongoose.Schema(
  {
    incidentCode: {
      type: String,
      required: true,
      unique: true,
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
    age: {
      type: Number,
      default: 70,
    },
    activityTitle: {
      type: String,
      default: 'ElderConnect Outing',
    },
    groupName: {
      type: String,
      default: 'Senior Group',
    },
    caretakerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CaretakerProfile',
      index: true,
    },
    caretakerName: {
      type: String,
      default: 'Assigned Caretaker',
    },
    location: {
      type: String,
      required: true,
    },
    triggeredAt: {
      type: String,
      default: () =>
        `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })}`,
    },
    reason: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Acknowledged', 'Escalated', 'Resolved'],
      default: 'Active',
      index: true,
    },
    acknowledgedBy: {
      type: String,
      default: null,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    resolvedBy: {
      type: String,
      default: null,
    },
    resolvedAt: {
      type: String,
      default: null,
    },
    emergencyContact: {
      type: String,
      default: '',
    },
    doctorDetails: {
      type: String,
      default: '',
    },
    resolutionNotes: {
      type: String,
      default: '',
    },
    simulatedNote: {
      type: String,
      default: 'SIMULATED FRONTEND/BACKEND SOS ALERT — For academic demonstration only',
    },
  },
  {
    timestamps: true,
  }
);

export const SOSAlert = mongoose.model('SOSAlert', SOSAlertSchema);
