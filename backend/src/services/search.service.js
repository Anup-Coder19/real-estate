import Listing from '../models/listing.index.js';
import { withinRadius } from '../utils/geoLocation.util.js';
import { getPagination, buildMeta } from '../utils/pagination.util.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exactCI = (s) => new RegExp(`^${escapeRegex(s)}$`, 'i');
const range = (min, max) => {
  if (min == null && max == null) return undefined;
  return { ...(min != null && { $gte: min }), ...(max != null && { $lte: max }) };
};

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { views: -1, createdAt: -1 },
};

/**
 * Proposal algorithm 6.2: map every non-empty filter to a MongoDB condition.
 * Only verified listings are ever searchable.
 */
export const buildSearchQuery = (f) => {
  const query = { status: 'verified', availability: f.availability || 'available' };

  if (f.category) query.category = f.category;
  if (f.listingType) query.listingType = f.listingType;

  if (f.province) query['location.province'] = exactCI(f.province);
  if (f.district) query['location.district'] = exactCI(f.district);
  if (f.municipality) query['location.municipality'] = exactCI(f.municipality);
  if (f.locality) query['location.locality'] = new RegExp(escapeRegex(f.locality), 'i');

  const price = range(f.minPrice, f.maxPrice);
  if (price) query.price = price;
  const area = range(f.minArea, f.maxArea);
  if (area) query.areaSqFt = area;

  if (f.bedrooms != null) query.bedrooms = { $gte: f.bedrooms };
  if (f.bathrooms != null) query.bathrooms = { $gte: f.bathrooms };
  if (f.furnishing) query.furnishing = f.furnishing;

  if (f.q) query.$text = { $search: f.q };
  if (f.lat != null && f.lng != null) {
    query['location.coordinates'] = withinRadius(f.lat, f.lng, f.radiusKm);
  }
  return query;
};

export const searchListings = async (filters) => {
  const { page, limit, skip } = getPagination(filters);
  const query = buildSearchQuery(filters);
  const sort = SORTS[filters.sort] || SORTS.newest;

  const [listings, total] = await Promise.all([
    Listing.find(query)
      .setOptions({ strictQuery: false }) // bedrooms/furnishing live on type schemas, not the base
      .select('-verifiedBy -rejectionReason')
      .populate('owner', 'name avatar role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Listing.countDocuments(query).setOptions({ strictQuery: false }),
  ]);
  return { listings, meta: buildMeta(total, page, limit) };
};
