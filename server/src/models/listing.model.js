import mongoose from "mongoose";
import { toSqFt } from '../utils/areaUnit.util.js';

const { Schema } = mongoose;

export const LISTING_TYPES = ['sale', 'rent'];
export const CATEGORIES = ['room', 'flat', 'house', 'plot']; // = discriminator values
export const LISTING_STATUS = ['draft', 'pending', 'verified', 'rejected'];
export const AVAILABILITY = ['available', 'sold', 'rented'];
export const FURNISHING = ['unfurnished', 'semi-furnished', 'furnished'];
export const LAND_TYPES = ['residential', 'commercial', 'agricultural'];
export const FACING = ['north', 'south', 'east', 'west', 'north-east', 'north-west', 'south-west', 'south-east'];
export { AREA_UNITS } from '../utils/areaUnit.util.js';

// Reused by the type files: flat/house/plot require an area, room does not
export const areaFields = (required = false)=>({
    value: {type: Number, min: 0, required},
    unit: {type: String, }
});

const imageSchema = new Schema(
    {url: {type: String, required: true}, publicId: {type: String, required: true} },
    {_id: false}
);

/**
 * BASE listing: everything every property type shares.
 * Type-specific fields live in roomListing / flatListing / houseListing / plotListing,
 * which are discriminators of this model - same "listings" collection, so search,
 * favorites, messages and admin approval all keep working with ONE query / ONE ref.
 *
 * discriminatorKey 'category' => the stored category field decides which type a document is.
 */

const ListingSchema = new Schema({
    owner: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    title: {type: String, required: true, trim: true, minlength: 10, maxlength: 120},
    description: {type: String, required: true, trim: true, maxlength: 5000},
    listingType: {type: String, enum: LISTING_TYPES, required: true},
    price: {type: Number, required: true, min:0}, //NPR
    priceNegotiable: {type: Boolean, default: false},
    rentPeriod: {type: String, enum: ['month', 'year'], default: undefined},

    location: {
      province: { type: String, trim: true },
      district: { type: String, required: true, trim: true },
      municipality: { type: String, required: true, trim: true },
      ward: { type: Number, min: 1, max: 35 },
      locality: { type: String, trim: true },
      address: { type: String, trim: true },
      coordinates: {
        type: { type: String, enum: ['Point'] },
        coordinates: { type: [Number], default: undefined }, // [lng, lat]
      },
    },

    areaSqFt: { type: Number, index: true }, // computed from area (defined per type) for filtering

    amenities: [{ type: String, trim: true }],
    images: [imageSchema],

    // Moderation workflow: draft -> pending -> verified | rejected
    status: { type: String, enum: LISTING_STATUS, default: 'draft', index: true },
    rejectionReason: String,
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,

    availability: { type: String, enum: AVAILABILITY, default: 'available' },
    views: { type: Number, default: 0 },
  },
  { timestamps: true, discriminatorKey: 'category' }
);

ListingSchema.pre('validate', function () {
  if (this.listingType === 'rent' && !this.rentPeriod) this.rentPeriod = 'month';
  if (this.listingType === 'sale') this.rentPeriod = undefined;
  if (this.area?.value != null && this.area?.unit) {
    this.areaSqFt = toSqFt(this.area.value, this.area.unit);
  }
});

ListingSchema.index({ title: 'text', description: 'text', 'location.locality': 'text' });
ListingSchema.index({ status: 1, availability: 1, category: 1, listingType: 1, price: 1 });
ListingSchema.index({ 'location.district': 1, 'location.municipality': 1 });
ListingSchema.index({ 'location.coordinates': '2dsphere' });

const Listing = mongoose.models.Listing || mongoose.model('Listing', ListingSchema);
export default Listing;