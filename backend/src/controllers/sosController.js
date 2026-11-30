import { SOSAlert } from '../models/SOSAlert.js';
import { SeniorProfile } from '../models/SeniorProfile.js';
import { CaretakerProfile } from '../models/CaretakerProfile.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { getIO } from '../config/socket.js';
import { notificationProvider } from '../services/notificationProvider.js';

// @desc    Trigger an emergency SOS alert
// @route   POST /api/sos/trigger
// @access  Private (Senior, Caretaker, Admin)
export const triggerSOS = async (req, res, next) => {
  try {
    const {
      seniorId,
      location = 'Baradari Gardens, Patiala (GPS: 30.3398° N, 76.3869° E)',
      activityTitle = 'ElderConnect Community Outing',
      groupName = 'Patiala Heritage Walk Group',
      notes = 'Medical assistance requested immediately',
      batteryLevel = '82%',
      networkStatus = '4G LTE Strong',
    } = req.body;

    let targetSenior = null;

    if (req.user.role === 'senior') {
      targetSenior = await SeniorProfile.findOne({ userId: req.user._id });
    } else if (seniorId) {
      targetSenior = await SeniorProfile.findById(seniorId);
    }

    const seniorName = targetSenior ? targetSenior.name : req.user.name;
    const sId = targetSenior ? targetSenior._id : req.user._id;
    const age = targetSenior ? targetSenior.age : 72;

    const incidentCode = `SOS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTimeStr = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const emergencyContacts = targetSenior && targetSenior.emergencyContacts?.length
      ? targetSenior.emergencyContacts
      : [
          { name: 'Dr. Amarjit Singh (Son)', relationship: 'Son', mobile: '+91 98140 12345' },
          { name: 'Preeti Sharma (Daughter)', relationship: 'Daughter', mobile: '+91 98765 43210' },
        ];

    const alert = await SOSAlert.create({
      incidentCode,
      seniorId: sId,
      seniorName,
      age,
      activityTitle,
      groupName,
      location,
      triggeredAt: nowTimeStr,
      reason: req.body.reason || notes || 'Emergency assistance requested immediately',
      status: 'Active',
      emergencyContact: targetSenior?.emergencyContactName
        ? `${targetSenior.emergencyContactName} (${targetSenior.emergencyContactPhone})`
        : 'Family Contact (+91 98140 12345)',
      doctorDetails: 'Dr. Arvind Malhotra (+91 98140 11223)',
    });

    // Create high-priority notification for Admin, Caretaker, Family
    await Notification.create({
      targetRoles: ['admin', 'caretaker', 'family'],
      recipientUserId: targetSenior?.userId || null,
      title: `EMERGENCY SOS: ${seniorName}`,
      message: `Critical alert triggered for ${seniorName} at ${location}. Assistance required immediately.`,
      type: 'sos',
      link: `/sos/${alert._id}`,
    });

    // Dispatch emergency notification email/SMS via NotificationProvider
    notificationProvider
      .sendEmergencySOSAlert({
        email: 'safety-desk@elderconnect.org',
        seniorName,
        location,
        emergencyType: alert.reason,
        phone: alert.emergencyContact,
      })
      .catch((err) => console.warn('SOS email dispatch warning:', err.message));

    // Create Audit Log
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'SOS_TRIGGERED',
      resource: 'SOSAlert',
      resourceId: alert._id.toString(),
      entity: 'SOSAlert',
      entityId: alert._id,
      details: { incidentCode, seniorName, location },
    });

    // Broadcast emergency SOS via Socket.IO
    const io = getIO();
    if (io) {
      io.emit('sos_alert', {
        alert,
        message: `EMERGENCY ALERT: ${seniorName} triggered SOS at ${location}`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'EMERGENCY SOS TRIGGERED: Caretakers and response team alerted',
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active (unresolved) SOS alerts
// @route   GET /api/sos/active
// @access  Private (Admin, Caretaker)
export const getActiveSOS = async (req, res, next) => {
  try {
    const alerts = await SOSAlert.find({
      status: { $in: ['Active', 'Acknowledged', 'Escalated'] },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all SOS alerts history
// @route   GET /api/sos
// @access  Private (Admin, Caretaker)
export const getAllSOS = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const alerts = await SOSAlert.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single SOS alert by ID
// @route   GET /api/sos/:id
// @access  Private
export const getSOSById = async (req, res, next) => {
  try {
    const alert = await SOSAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'SOS Incident not found' });
    }

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Acknowledge SOS alert
// @route   PATCH /api/sos/:id/acknowledge
// @access  Private (Caretaker, Admin)
export const acknowledgeSOS = async (req, res, next) => {
  try {
    const alert = await SOSAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'SOS Incident not found' });
    }

    const nowTimeStr = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    alert.status = 'Acknowledged';
    alert.acknowledgedAt = nowTimeStr;
    alert.assignedResponder = req.user.name;
    await alert.save();

    const io = getIO();
    if (io) {
      io.emit('sos_status_changed', {
        alertId: alert._id,
        status: 'Acknowledged',
        responder: req.user.name,
      });
    }

    res.status(200).json({
      success: true,
      message: `SOS Acknowledged by ${req.user.name}`,
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update SOS status (Assistance Dispatched or Resolved)
// @route   PATCH /api/sos/:id/status
// @access  Private (Caretaker, Admin)
export const updateSOSStatus = async (req, res, next) => {
  try {
    const { status, notes, resolutionDetails } = req.body;
    const allowed = ['Acknowledged', 'Escalated', 'Resolved'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const alert = await SOSAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'SOS Incident not found' });
    }

    const nowTimeStr = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    alert.status = status;
    if (status === 'Resolved') {
      alert.resolvedAt = new Date();
      alert.resolvedBy = req.user.name;
      alert.resolutionNotes = resolutionDetails || notes || 'Issue resolved safely by response team.';
    }

    await alert.save();

    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: `SOS_${status.toUpperCase().replace(/\s+/g, '_')}`,
      resource: 'SOSAlert',
      resourceId: alert._id.toString(),
      entity: 'SOSAlert',
      entityId: alert._id,
      details: { status, responder: req.user.name },
    });

    const io = getIO();
    if (io) {
      io.emit('sos_status_changed', {
        alertId: alert._id,
        status,
        responder: req.user.name,
      });
    }

    res.status(200).json({
      success: true,
      message: `SOS incident status updated to ${status}`,
      data: alert,
    });
  } catch (error) {
    next(error);
  }
};
