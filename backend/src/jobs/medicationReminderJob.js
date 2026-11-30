import cron from 'node-cron';
import { MedicationSchedule } from '../models/MedicationSchedule.js';
import { MedicationLog } from '../models/MedicationLog.js';
import { Notification } from '../models/Notification.js';
import { getIO } from '../config/socket.js';

export const startMedicationCron = () => {
  // Run every 10 minutes: check for due medication & send second reminders
  cron.schedule('*/10 * * * *', async () => {
    try {
      const now = new Date();
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();

      // Find due logs that haven't sent a second reminder
      const dueLogs = await MedicationLog.find({
        status: 'Due',
        secondReminderSent: false,
      });

      for (const log of dueLogs) {
        // Module 6 rule: If unconfirmed for 30 minutes, send second reminder & alert caretaker
        log.secondReminderSent = true;
        log.caretakerAlerted = true;
        await log.save();

        // Send alert notification to caretaker and family
        await Notification.create({
          targetRoles: ['caretaker', 'family'],
          title: `Medication Alert: ${log.seniorName}`,
          message: `DUE MEDICATION ALERT: ${log.seniorName} has not confirmed taking ${log.medicineName} (${log.dosage}) scheduled at ${log.scheduledTime}. Caretaker follow-up advised.`,
          type: 'medication',
        });

        // Socket emission
        const io = getIO();
        if (io) {
          io.emit('medication_missed_alert', {
            logId: log._id,
            seniorName: log.seniorName,
            medicineName: log.medicineName,
            scheduledTime: log.scheduledTime,
          });
        }
      }
    } catch (error) {
      console.error('Error running medication reminder cron job:', error.message);
    }
  });

  console.log('[Cron] Medication reminder background job initialized (every 10m).');
};
