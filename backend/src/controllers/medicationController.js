import { MedicationSchedule } from '../models/MedicationSchedule.js';
import { MedicationLog } from '../models/MedicationLog.js';
import { SeniorProfile } from '../models/SeniorProfile.js';
import { FamilyProfile } from '../models/FamilyProfile.js';
import { ConsentRecord } from '../models/ConsentRecord.js';
import { Notification } from '../models/Notification.js';
import { getIO } from '../config/socket.js';

// @desc    Get medication schedules
// @route   GET /api/medications
// @access  Private
export const getMedicationSchedules = async (req, res, next) => {
  try {
    const filter = { active: true };

    if (req.user.role === 'senior') {
      const seniorProfile = await SeniorProfile.findOne({ userId: req.user._id });
      if (!seniorProfile) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      filter.seniorId = seniorProfile._id;
    } else if (req.user.role === 'family') {
      const familyProfile = await FamilyProfile.findOne({ userId: req.user._id });
      if (!familyProfile || !familyProfile.linkedSeniors.length) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }

      // Check consent
      const validSeniors = [];
      for (const seniorId of familyProfile.linkedSeniors) {
        const consent = await ConsentRecord.findOne({
          familyUserId: req.user._id,
          seniorId,
          shareMedicationHistory: true,
          status: 'Active',
        });
        if (consent) {
          validSeniors.push(seniorId);
        }
      }

      if (req.query.seniorId) {
        if (!validSeniors.some((s) => s.toString() === req.query.seniorId)) {
          return res.status(403).json({
            success: false,
            message: 'Consent required to view this senior\'s medication schedule',
          });
        }
        filter.seniorId = req.query.seniorId;
      } else {
        filter.seniorId = { $in: validSeniors };
      }
    } else if (req.query.seniorId) {
      filter.seniorId = req.query.seniorId;
    }

    const schedules = await MedicationSchedule.find(filter).sort({ time: 1 });

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add new medication schedule
// @route   POST /api/medications
// @access  Private (Senior, Family, Admin)
export const createMedicationSchedule = async (req, res, next) => {
  try {
    const {
      seniorId,
      medicineName,
      dosage,
      time,
      frequency = 'Daily',
      duringActivity,
      notes,
    } = req.body;

    let targetSeniorId = seniorId;
    let seniorName = '';

    if (req.user.role === 'senior') {
      const profile = await SeniorProfile.findOne({ userId: req.user._id });
      if (!profile) {
        return res.status(404).json({ success: false, message: 'Senior profile not found' });
      }
      targetSeniorId = profile._id;
      seniorName = profile.name;
    } else {
      if (!targetSeniorId) {
        return res.status(400).json({ success: false, message: 'seniorId is required' });
      }
      const profile = await SeniorProfile.findById(targetSeniorId);
      if (!profile) {
        return res.status(404).json({ success: false, message: 'Senior not found' });
      }
      seniorName = profile.name;
    }

    const schedule = await MedicationSchedule.create({
      seniorId: targetSeniorId,
      seniorName,
      medicineName,
      dosage,
      time,
      frequency,
      duringActivity: duringActivity || null,
      notes: notes || '',
      active: true,
    });

    // Also create initial log for today
    await MedicationLog.create({
      scheduleId: schedule._id,
      seniorId: targetSeniorId,
      seniorName,
      medicineName,
      scheduledTime: time,
      dosage,
      status: 'Due',
    });

    res.status(201).json({
      success: true,
      message: 'Medication reminder scheduled successfully',
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update medication schedule
// @route   PUT /api/medications/:id
// @access  Private
export const updateMedicationSchedule = async (req, res, next) => {
  try {
    const schedule = await MedicationSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    Object.assign(schedule, req.body);
    await schedule.save();

    res.status(200).json({
      success: true,
      message: 'Medication schedule updated',
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete / deactivate medication schedule
// @route   DELETE /api/medications/:id
// @access  Private
export const deleteMedicationSchedule = async (req, res, next) => {
  try {
    const schedule = await MedicationSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    schedule.active = false;
    await schedule.save();

    res.status(200).json({
      success: true,
      message: 'Medication reminder deactivated',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get medication logs (today or history)
// @route   GET /api/medications/logs
// @access  Private
export const getMedicationLogs = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role === 'senior') {
      const seniorProfile = await SeniorProfile.findOne({ userId: req.user._id });
      if (seniorProfile) {
        filter.seniorId = seniorProfile._id;
      }
    } else if (req.query.seniorId) {
      filter.seniorId = req.query.seniorId;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const logs = await MedicationLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark medication as taken
// @route   PATCH /api/medications/logs/:id/taken
// @access  Private
export const markMedicationTaken = async (req, res, next) => {
  try {
    const log = await MedicationLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ success: false, message: 'Medication log not found' });
    }

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    log.status = 'Taken';
    log.takenAt = nowTime;
    await log.save();

    // Broadcast socket event
    const io = getIO();
    if (io) {
      io.emit('medication_taken', {
        logId: log._id,
        seniorName: log.seniorName,
        medicineName: log.medicineName,
        takenAt: nowTime,
      });
    }

    res.status(200).json({
      success: true,
      message: `Marked ${log.medicineName} as taken at ${nowTime}`,
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get medication adherence statistics
// @route   GET /api/medications/adherence
// @access  Private
export const getAdherenceStats = async (req, res, next) => {
  try {
    let seniorId = req.query.seniorId;

    if (req.user.role === 'senior') {
      const profile = await SeniorProfile.findOne({ userId: req.user._id });
      if (profile) {
        seniorId = profile._id;
      }
    }

    const filter = seniorId ? { seniorId } : {};

    const [total, taken, missed] = await Promise.all([
      MedicationLog.countDocuments(filter),
      MedicationLog.countDocuments({ ...filter, status: 'Taken' }),
      MedicationLog.countDocuments({ ...filter, status: 'Missed' }),
    ]);

    const adherenceRate = total > 0 ? Math.round((taken / total) * 100) : 100;

    res.status(200).json({
      success: true,
      data: {
        total,
        taken,
        missed,
        adherenceRate,
      },
    });
  } catch (error) {
    next(error);
  }
};
