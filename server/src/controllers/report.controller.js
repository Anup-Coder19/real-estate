import Report from '../models/report.model.js';
import Listing from '../models/listing.index.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendCreated } from '../utils/apiResponse.util.js';
import { notifyAdmins } from '../services/notification.service.js';

export const createReport = asyncHandler(async (req, res) => {
  const { listingId, reason, description } = req.body;
  const listing = await Listing.findById(listingId).select('title');
  if (!listing) throw new ApiError(404, 'Listing not found.');

  const already = await Report.exists({ reporter: req.user._id, listing: listingId });
  if (already) throw new ApiError(409, 'You have already reported this listing.');

  const report = await Report.create({ reporter: req.user._id, listing: listingId, reason, description });
  await notifyAdmins({ type: 'report', title: 'A listing was reported', message: `${listing.title} - ${reason}`, listing: listing._id });
  sendCreated(res, { message: 'Thanks - our team will review this listing.', data: { report } });
});
