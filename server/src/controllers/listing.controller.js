import * as listingService from '../services/listing.service.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.util.js';

export const createListing = asyncHandler(async (req, res) => {
  const listing = await listingService.createListing(req.user, req.body);

  sendCreated(res, {
    message: 'Listing saved as draft. Add photos, then submit for verification.',
    data: { listing },
  });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await listingService.getListingById(
    req.params.id,
    req.user
  );

  sendSuccess(res, {
    data: { listing },
  });
});

export const getMyListings = asyncHandler(async (req, res) => {
  const { listings, meta } = await listingService.getMyListings(
    req.user,
    req.query
  );

  sendSuccess(res, {
    data: { listings },
    meta,
  });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await listingService.updateListing(
    req.params.id,
    req.user,
    req.body
  );

  sendSuccess(res, {
    message: 'Listing updated',
    data: { listing },
  });
});

export const setAvailability = asyncHandler(async (req, res) => {
  const listing = await listingService.setAvailability(
    req.params.id,
    req.user,
    req.body.availability
  );

  sendSuccess(res, {
    message: 'Availability updated',
    data: { listing },
  });
});

export const submitListing = asyncHandler(async (req, res) => {
  const listing = await listingService.submitForReview(
    req.params.id,
    req.user
  );

  sendSuccess(res, {
    message: 'Listing submitted for verification',
    data: { listing },
  });
});

export const uploadImages = asyncHandler(async (req, res) => {
  const listing = await listingService.addImages(
    req.params.id,
    req.user,
    req.files
  );

  sendSuccess(res, {
    message: 'Images uploaded',
    data: { listing },
  });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const listing = await listingService.removeImage(
    req.params.id,
    req.user,
    req.query.publicId
  );

  sendSuccess(res, {
    message: 'Image removed',
    data: { listing },
  });
});

export const deleteListing = asyncHandler(async (req, res) => {
  await listingService.deleteListing(req.params.id, req.user);

  sendSuccess(res, {
    message: 'Listing deleted',
  });
});