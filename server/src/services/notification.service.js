import Notification from '../models/notification.model.js';
import User, { ROLES } from '../models/user.model.js';
import { logger } from '../utils/logger.util.js';

// Notifications are a side effect: a failure here must never break the main request.
export const notifyUser = async (userId, { type, title, message, listing }) => {
  try {
    await Notification.create({ user: userId, type, title, message, listing });
  } catch (err) {
    logger.error('Failed to create notification', err.message);
  }
};

export const notifyAdmins = async ({ type, title, message, listing }) => {
  try {
    const admins = await User.find({ role: ROLES.ADMIN, isActive: true }).select('_id');
    if (!admins.length) return;
    await Notification.insertMany(admins.map((a) => ({ user: a._id, type, title, message, listing })));
  } catch (err) {
    logger.error('Failed to notify admins', err.message);
  }
};
