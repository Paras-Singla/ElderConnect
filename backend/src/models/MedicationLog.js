import mongoose from 'mongoose';

const MedicationLogSchema = new mongoose.Schema(
  {
    scheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MedicationSchedule',
      required: true,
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
    medicineName: {
      type: String,
      required: true,
    },
    scheduledTime: {
      type: String,
      required: true,
    },
    dosage: {
      type: String,
      default: '1 Tablet',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Due', 'Taken', 'Missed'],
      default: 'Due',
      index: true,
    },
    takenAt: {
      type: String,
      default: null,
    },
    secondReminderSent: {
      type: Boolean,
      default: false,
    },
    caretakerAlerted: {
      type: Boolean,
      default: false,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const MedicationLog = mongoose.model('MedicationLog', MedicationLogSchema);
