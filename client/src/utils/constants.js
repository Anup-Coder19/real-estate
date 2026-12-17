import { BedDouble, Building2, Home, Trees } from 'lucide-react';

export const APP_NAME = 'GharKhoj'; // rename the product here

export const CATEGORIES = [
  { value: 'room', label: 'Room', icon: BedDouble, hint: 'Rent by the month, single or shared' },
  { value: 'flat', label: 'Flat', icon: Building2, hint: 'Bedrooms, floor level, parking' },
  { value: 'house', label: 'House', icon: Home, hint: 'Floors, road width, year built' },
  { value: 'plot', label: 'Plot', icon: Trees, hint: 'Measured in Aana, Dhur, Kattha, Bigha' },
];
export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label]));
export const CATEGORY_ICON = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.icon]));

export const LISTING_TYPES = [
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
];

export const AREA_UNITS = [
  { value: 'sqft', label: 'sq ft' },
  { value: 'dhur', label: 'Dhur' },
  { value: 'kattha', label: 'Kattha' },
  { value: 'bigha', label: 'Bigha' },
  { value: 'aana', label: 'Aana' },
  { value: 'ropani', label: 'Ropani' },
];
export const AREA_UNIT_LABEL = Object.fromEntries(AREA_UNITS.map((u) => [u.value, u.label]));

export const FURNISHING = ['unfurnished', 'semi-furnished', 'furnished'];
export const LAND_TYPES = ['residential', 'commercial', 'agricultural'];
export const FACING = ['north', 'south', 'east', 'west', 'north-east', 'north-west', 'south-east', 'south-west'];
export const TENANTS = ['family', 'student', 'professional', 'any'];

export const DISTRICTS = [
  'Kailali', 'Kanchanpur', 'Doti', 'Bardiya', 'Banke', 'Dang', 'Kapilvastu', 'Rupandehi',
  'Kaski', 'Chitwan', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Morang', 'Sunsari', 'Jhapa',
];

/**
 * Mirrors the backend discriminators (roomListing / flatListing / houseListing / plotListing).
 * The post-listing wizard AND the detail page are generated from this list,
 * so adding a property type or field = edit this file (+ the backend model/validator).
 */
export const TYPE_FIELDS = {
  room: [
    { name: 'furnishing', label: 'Furnishing', type: 'select', options: FURNISHING },
    { name: 'attachedBathroom', label: 'Attached bathroom', type: 'boolean' },
    { name: 'preferredTenant', label: 'Preferred tenant', type: 'select', options: TENANTS },
    { name: 'floor', label: 'Floor', type: 'number' },
    { name: 'parking', label: 'Parking', type: 'boolean' },
  ],
  flat: [
    { name: 'bedrooms', label: 'Bedrooms', type: 'number', required: true },
    { name: 'bathrooms', label: 'Bathrooms', type: 'number', required: true },
    { name: 'floor', label: 'Floor', type: 'number' },
    { name: 'totalFloors', label: 'Floors in building', type: 'number' },
    { name: 'furnishing', label: 'Furnishing', type: 'select', options: FURNISHING },
    { name: 'parking', label: 'Parking', type: 'boolean' },
    { name: 'facing', label: 'Facing', type: 'select', options: FACING },
    { name: 'builtYear', label: 'Year built', type: 'number' },
  ],
  house: [
    { name: 'bedrooms', label: 'Bedrooms', type: 'number', required: true },
    { name: 'bathrooms', label: 'Bathrooms', type: 'number', required: true },
    { name: 'floors', label: 'Number of floors', type: 'number' },
    { name: 'furnishing', label: 'Furnishing', type: 'select', options: FURNISHING },
    { name: 'parking', label: 'Parking', type: 'boolean' },
    { name: 'facing', label: 'Facing', type: 'select', options: FACING },
    { name: 'roadWidthFt', label: 'Road width (ft)', type: 'number' },
    { name: 'builtYear', label: 'Year built', type: 'number' },
  ],
  plot: [
    { name: 'landType', label: 'Land type', type: 'select', options: LAND_TYPES, required: true },
    { name: 'roadWidthFt', label: 'Road width (ft)', type: 'number' },
    { name: 'facing', label: 'Facing', type: 'select', options: FACING },
    { name: 'cornerPlot', label: 'Corner plot', type: 'boolean' },
    { name: 'boundaryWall', label: 'Boundary wall', type: 'boolean' },
  ],
};
export const AREA_REQUIRED = { room: false, flat: true, house: true, plot: true };

export const STATUS_STYLE = {
  draft: 'bg-line text-muted',
  pending: 'bg-marigold-soft text-[#7a5600]',
  verified: 'bg-brand-soft text-brand-dark',
  rejected: 'bg-danger-soft text-danger',
};
export const STATUS_LABEL = { draft: 'Draft', pending: 'Waiting for review', verified: 'Live', rejected: 'Needs changes' };

export const LISTER_ROLES = ['landlord', 'agent', 'admin'];
