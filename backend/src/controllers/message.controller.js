import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';
import Listing from '../models/listing.index.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';
import { getPagination, buildMeta } from '../utils/pagination.util.js';
import { notifyUser } from '../services/notification.service.js';
import { emitToUser } from '../socket.js';

const postMessage = async (conversation, sender, text) => {
  const message = await Message.create({ conversation: conversation._id, sender: sender._id, content: text });
  conversation.lastMessage = text.slice(0, 120);
  conversation.lastMessageAt = new Date();
  await conversation.save();

  // Tell both people right away (the sender too, for their other tabs)
  conversation.participants.forEach((userId) => {
    emitToUser(userId, 'message:new', { conversationId: String(conversation._id) });
  });

  const recipient = conversation.participants.find((p) => !p.equals(sender._id));
  await notifyUser(recipient, {
    type: 'new_message',
    title: `New message from ${sender.name}`,
    message: text.slice(0, 120),
    listing: conversation.listing,
  });
  return message;
};

// Seeker -> owner: first message about a listing (reuses the conversation if one exists)
export const startConversation = asyncHandler(async (req, res) => {
  const { listingId, text } = req.body;
  const listing = await Listing.findOne({ _id: listingId, status: 'verified' });
  if (!listing) throw new ApiError(404, 'Listing not found.');
  if (listing.owner.equals(req.user._id)) throw new ApiError(400, 'You cannot message yourself about your own listing.');

  let conversation = await Conversation.findOne({
    listing: listingId,
    participants: { $all: [req.user._id, listing.owner] },
  });
  if (!conversation) {
    conversation = await Conversation.create({ listing: listingId, participants: [req.user._id, listing.owner] });
  }
  const message = await postMessage(conversation, req.user, text);
  sendCreated(res, { message: 'Message sent', data: { conversationId: conversation._id, message } });
});

// Reply inside an existing conversation (either participant)
export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id });
  if (!conversation) throw new ApiError(404, 'Conversation not found.');
  const message = await postMessage(conversation, req.user, req.body.text);
  sendCreated(res, { message: 'Message sent', data: { message } });
});

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .sort({ lastMessageAt: -1 })
    .populate('listing', 'title images category listingType price')
    .populate('participants', 'name avatar');
  sendSuccess(res, { data: { conversations } });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id });
  if (!conversation) throw new ApiError(404, 'Conversation not found.');

  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 30, maxLimit: 100 });
  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversation._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Message.countDocuments({ conversation: conversation._id }),
  ]);
  // Opening a conversation marks the other person's messages as read
  await Message.updateMany(
    { conversation: conversation._id, sender: { $ne: req.user._id }, readAt: { $exists: false } },
    { $set: { readAt: new Date() } }
  );
  sendSuccess(res, { data: { messages: messages.reverse() }, meta: buildMeta(total, page, limit) });
});
