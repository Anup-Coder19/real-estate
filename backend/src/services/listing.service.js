
import Listing from '../models/listing.index.js';
import Favorite from '../models/favorite.model.js';
import { ROLES } from '../models/user.model.js';
import ApiError from '../utils/apiError.util.js';
import { toGeoPoint } from '../utils/geoLocation.util.js';
import { getPagination, buildMeta } from '../utils/pagination.util.js';
import {
  uploadImageBuffer,
  deleteImage,
} from './upload.service.js';
import {
  notifyAdmins,
  notifyUser,
} from './notification.service.js';

const MAX_IMAGES = 10;

// Convert location latitude/longitude into a GeoJSON point.
const buildPayload = (data) => {
  const payload = { ...data };

  if (data.location) {
    const { latitude, longitude, ...rest } = data.location;

    payload.location = { ...rest };

    if (latitude != null && longitude != null) {
      payload.location.coordinates = toGeoPoint(latitude, longitude);
    }
  }

  return payload;
};

// Flatten nested objects so partial updates preserve existing fields.
const flatten = (obj, prefix = '') =>
  Object.entries(obj).reduce((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !(value instanceof Date)
    ) {
      Object.assign(acc, flatten(value, path));
    } else {
      acc[path] = value;
    }

    return acc;
  }, {});

// Find a listing and verify that the user can manage it.
const findOwnedListing = async (id, user) => {
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  const isOwner = listing.owner.equals(user._id);
  const isAdmin = user.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ApiError(
      403,
      'You can only manage your own listings.'
    );
  }

  return listing;
};

// Create a new draft listing.
export const createListing = async (user, data) => {
  return Listing.create({
    ...buildPayload(data),
    owner: user._id,
    status: 'draft',
  });
};

// Update listing details.
export const updateListing = async (id, user, data) => {
  const listing = await findOwnedListing(id, user);

  if (data.category && data.category !== listing.category) {
    throw new ApiError(
      400,
      'The property category cannot be changed. Create a new listing instead.'
    );
  }

  Object.entries(flatten(buildPayload(data))).forEach(
    ([path, value]) => listing.set(path, value)
  );

  // Edited verified listings must go through moderation again.
  if (listing.status === 'verified') {
    listing.status = 'pending';
    listing.verifiedBy = undefined;
    listing.verifiedAt = undefined;

    await listing.save();

    await notifyAdmins({
      type: 'listing_submitted',
      title: 'Edited listing needs re-verification',
      message: listing.title,
      listing: listing._id,
    });

    return listing;
  }

  return listing.save();
};

// Update property availability.
export const setAvailability = async (id, user, availability) => {
  const listing = await findOwnedListing(id, user);

  listing.availability = availability;

  return listing.save();
};

// Submit a draft or rejected listing for admin review.
export const submitForReview = async (id, user) => {
  const listing = await findOwnedListing(id, user);

  if (!['draft', 'rejected'].includes(listing.status)) {
    throw new ApiError(
      400,
      `A ${listing.status} listing cannot be submitted for review.`
    );
  }

  if (!listing.images.length) {
    throw new ApiError(
      400,
      'Add at least one photo before submitting.'
    );
  }

  listing.status = 'pending';
  listing.rejectionReason = undefined;

  await listing.save();

  await notifyAdmins({
    type: 'listing_submitted',
    title: 'New listing awaiting verification',
    message: listing.title,
    listing: listing._id,
  });

  return listing;
};

// Upload property images to Cloudinary and save their details in MongoDB.
export const addImages = async (id, user, files = []) => {
  if (!files.length) {
    throw new ApiError(400, 'No images uploaded.');
  }

  const listing = await findOwnedListing(id, user);

  if (listing.images.length + files.length > MAX_IMAGES) {
    throw new ApiError(
      400,
      `A listing can have at most ${MAX_IMAGES} photos.`
    );
  }

  // Check every file before uploading anything.
  if (files.some((file) => !file?.buffer)) {
    throw new ApiError(
      400,
      'One or more image files are invalid.'
    );
  }

  // Upload images individually so partial failures can be cleaned up.
  const uploaded = [];

  try {
    for (const file of files) {
      const image = await uploadImageBuffer(
        file.buffer,
        'real-estate/listings'
      );

      uploaded.push(image);
    }

    listing.images.push(...uploaded);

    return await listing.save();
  } catch (error) {
    // Remove any successfully uploaded files if a later upload
    // or the MongoDB save fails.
    await Promise.allSettled(
      uploaded.map((image) => deleteImage(image.publicId))
    );

    throw error;
  }
};

// Remove a property image from MongoDB and Cloudinary.
export const removeImage = async (id, user, publicId) => {
  if (!publicId) {
    throw new ApiError(400, 'Image public ID is required.');
  }

  const listing = await findOwnedListing(id, user);

  const imageExists = listing.images.some(
    (image) => image.publicId === publicId
  );

  if (!imageExists) {
    throw new ApiError(
      404,
      'Image not found on this listing.'
    );
  }

  listing.images = listing.images.filter(
    (image) => image.publicId !== publicId
  );

  // Save the database change before deleting from Cloudinary.
  await listing.save();

  await deleteImage(publicId);

  return listing;
};

// Delete a listing and its associated images and favorites.
export const deleteListing = async (id, user) => {
  const listing = await findOwnedListing(id, user);

  await Favorite.deleteMany({ listing: listing._id });

  await listing.deleteOne();

  // Clean up Cloudinary images after deleting the listing.
  await Promise.allSettled(
    listing.images.map((image) => deleteImage(image.publicId))
  );
};

// Get a listing by ID, respecting visibility rules.
export const getListingById = async (id, viewer) => {
  const listing = await Listing.findById(id).populate(
    'owner',
    'name phone avatar role createdAt'
  );

  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  const isOwner = Boolean(
    viewer && listing.owner?._id?.equals(viewer._id)
  );

  const isAdmin = viewer?.role === ROLES.ADMIN;

  // Only owners and admins can see unverified listings.
  if (
    listing.status !== 'verified' &&
    !isOwner &&
    !isAdmin
  ) {
    throw new ApiError(404, 'Listing not found.');
  }

  // Increment views for verified listings viewed by non-owners.
  if (listing.status === 'verified' && !isOwner) {
    Listing.updateOne(
      { _id: id },
      { $inc: { views: 1 } }
    ).exec();
  }

  const data = listing.toObject();

  // Hide phone numbers from logged-out visitors.
  if (!viewer && data.owner) {
    delete data.owner.phone;
  }

  return data;
};

// Get the logged-in user's listings.
export const getMyListings = async (user, query) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {
    owner: user._id,
    ...(query.status && { status: query.status }),
  };

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Listing.countDocuments(filter),
  ]);

  return {
    listings,
    meta: buildMeta(total, page, limit),
  };
};

/* ---------- Admin moderation ---------- */

// Get listings waiting for moderation.
export const getListingsForModeration = async (query) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {
    status: query.status || 'pending',
  };

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate('owner', 'name email phone role')
      .sort({ updatedAt: 1 })
      .skip(skip)
      .limit(limit),

    Listing.countDocuments(filter),
  ]);

  return {
    listings,
    meta: buildMeta(total, page, limit),
  };
};

// Approve a pending listing.
export const approveListing = async (id, admin) => {
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.status !== 'pending') {
    throw new ApiError(
      400,
      'Only pending listings can be approved.'
    );
  }

  listing.status = 'verified';
  listing.verifiedBy = admin._id;
  listing.verifiedAt = new Date();
  listing.rejectionReason = undefined;

  await listing.save();

  await notifyUser(listing.owner, {
    type: 'listing_approved',
    title: 'Your listing is live',
    message: listing.title,
    listing: listing._id,
  });

  return listing;
};

// Reject a pending listing.
export const rejectListing = async (id, admin, reason) => {
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.status !== 'pending') {
    throw new ApiError(
      400,
      'Only pending listings can be rejected.'
    );
  }

  listing.status = 'rejected';
  listing.rejectionReason = reason;
  listing.verifiedBy = admin._id;

  await listing.save();

  await notifyUser(listing.owner, {
    type: 'listing_rejected',
    title: 'Your listing needs changes',
    message: reason,
    listing: listing._id,
  });

  return listing;
};