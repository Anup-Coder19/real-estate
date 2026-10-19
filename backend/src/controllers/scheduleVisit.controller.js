import ScheduleVisit from '../models/scheduleVisit.model.js';
import Listing from '../models/listing.index.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';
import { notifyUser } from '../services/notification.service.js';

export const requestVisit = asyncHandler(async (req, res) => {
  const { listingId, preferredDate, preferredTime, note } = req.body;
  const listing = await Listing.findOne({ _id: listingId, status: 'verified', availability: 'available' });
  if (!listing) throw new ApiError(404, 'This listing is not available for visits.');
  if (listing.owner.equals(req.user._id)) throw new ApiError(400, 'You cannot book a visit to your own listing.');

  const visit = await ScheduleVisit.create({
    listing: listing._id, seeker: req.user._id, owner: listing.owner, preferredDate, preferredTime, note,
  });
  await notifyUser(listing.owner, {
    type: 'visit_requested',
    title: `${req.user.name} requested a visit`,
    message: listing.title,
    listing: listing._id,
  });
  sendCreated(res, { message: 'Visit request sent', data: { visit } });
});

// Returns visits where the current user is the seeker OR the owner
export const getMyVisits = asyncHandler(async (req, res) => {
  const visits = await ScheduleVisit.find({ $or: [{ seeker: req.user._id }, { owner: req.user._id }] })
    .sort({ preferredDate: 1 })
    .populate('listing', 'title images location')
    .populate('seeker owner', 'name phone');
  sendSuccess(res, { data: { visits } });
});

export const updateVisitStatus = asyncHandler(async (req, res) => {
  const visit = await ScheduleVisit.findById(req.params.id);
  if (!visit) throw new ApiError(404, 'Visit request not found.');

  const isOwner = visit.owner.equals(req.user._id);
  const isSeeker = visit.seeker.equals(req.user._id);
  if (!isOwner && !isSeeker) throw new ApiError(403, 'Not allowed.');

  const { status } = req.body;
  // Owners confirm/decline/complete; seekers can only cancel
  if (isSeeker && !isOwner && status !== 'cancelled') throw new ApiError(403, 'You can only cancel your own request.');
  if (['declined', 'cancelled', 'completed'].includes(visit.status)) {
    throw new ApiError(400, `This visit is already ${visit.status}.`);
  }

  visit.status = status;
  await visit.save();
  await notifyUser(isOwner ? visit.seeker : visit.owner, {
    type: 'visit_updated',
    title: `Visit ${status}`,
    listing: visit.listing,
  });
  sendSuccess(res, { message: 'Visit updated', data: { visit } });
});
