import mongoose from 'mongoose';

const MedicationScheduleSchema = new mongoose.Schema(
  {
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
    dosage: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    frequency: {
      type: String,
      default: 'Daily',
    },
    duringActivity: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const MedicationSchedule = mongoose.model('MedicationSchedule', MedicationScheduleSchema);
