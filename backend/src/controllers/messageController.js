import { Message } from '../models/Message.js';
import { Group } from '../models/Group.js';
import { GroupMember } from '../models/GroupMember.js';
import { SeniorProfile } from '../models/SeniorProfile.js';
import { CaretakerProfile } from '../models/CaretakerProfile.js';
import { DriverProfile } from '../models/DriverProfile.js';
import { getIO } from '../config/socket.js';
import { uploadFileToCloud } from '../middleware/uploadMiddleware.js';

// @desc    Get all messages for a group
// @route   GET /api/messages/group/:groupId
// @access  Private
export const getGroupMessages = async (req, res, next) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const messages = await Message.find({ groupId })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name role avatar');

    // Mark messages as read by current user
    await Message.updateMany(
      { groupId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message to a group
// @route   POST /api/messages/group/:groupId
// @access  Private
export const sendMessage = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const { text, imageUrl } = req.body;

    if (!text && !imageUrl && !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Message text or image is required',
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    let finalImageUrl = imageUrl || null;
    if (req.file) {
      finalImageUrl = await uploadFileToCloud(req.file, 'elderconnect/chat');
    }

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const message = await Message.create({
      groupId,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text: text || (finalImageUrl ? 'Shared an image' : ''),
      time: nowTime,
      readBy: [req.user._id],
      imageUrl: finalImageUrl,
    });

    // Real-time socket broadcast to room
    const io = getIO();
    if (io) {
      io.to(`group:${groupId}`).emit('new_message', {
        message,
        groupId,
      });
    }

    res.status(201).json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all group messages as read
// @route   PATCH /api/messages/group/:groupId/read
// @access  Private
export const markMessagesAsRead = async (req, res, next) => {
  try {
    const { groupId } = req.params;

    await Message.updateMany(
      { groupId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
    });
  } catch (error) {
    next(error);
  }
};
