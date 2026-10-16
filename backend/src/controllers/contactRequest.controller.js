import ContactRequest from '../models/contactRequest.model.js';
import Listing from '../models/listing.index.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';
import { notifyUser } from '../services/notification.service.js';

export const createContactRequest = asyncHandler(async (req, res) => {
  const { listingId, ...rest } = req.body;
  const listing = await Listing.findOne({ _id: listingId, status: 'verified' });
  if (!listing) throw new ApiError(404, 'Listing not found.');
  if (listing.owner.equals(req.user._id)) throw new ApiError(400, 'You cannot contact yourself.');

  const request = await ContactRequest.create({ ...rest, listing: listing._id, from: req.user._id, to: listing.owner });
  await notifyUser(listing.owner, {
    type: 'contact_request',
    title: 'New contact request',
    message: `${rest.name} wants to reach you about "${listing.title}"`,
    listing: listing._id,
  });
  sendCreated(res, { message: 'Contact request sent', data: { request } });
});

// ?box=received (default, for owners/agents) | sent
export const getContactRequests = asyncHandler(async (req, res) => {
  const field = req.query.box === 'sent' ? 'from' : 'to';
  const requests = await ContactRequest.find({ [field]: req.user._id })
    .sort({ createdAt: -1 })
    .populate('listing', 'title images');
  sendSuccess(res, { data: { requests } });
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const request = await ContactRequest.findOne({ _id: req.params.id, to: req.user._id });
  if (!request) throw new ApiError(404, 'Contact request not found.');
  request.status = req.body.status;
  await request.save();
  sendSuccess(res, { message: 'Status updated', data: { request } });
});
