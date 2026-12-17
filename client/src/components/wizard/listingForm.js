import { AREA_REQUIRED, TYPE_FIELDS } from '../../utils/constants.js';

export const emptyForm = () => ({
  category: '',
  listingType: '',
  title: '',
  description: '',
  price: '',
  priceNegotiable: false,
  rentPeriod: 'month',
  areaValue: '',
  areaUnit: 'sqft',
  fields: {}, // type-specific values, keyed by TYPE_FIELDS[category][].name
  amenities: '',
  location: { province: '', district: '', municipality: '', ward: '', locality: '', address: '', latitude: '', longitude: '' },
});

// API listing -> form state (used when editing)
export const fromListing = (l) => {
  const form = emptyForm();
  Object.assign(form, {
    category: l.category,
    listingType: l.listingType,
    title: l.title ?? '',
    description: l.description ?? '',
    price: String(l.price),
    priceNegotiable: Boolean(l.priceNegotiable),
    rentPeriod: l.rentPeriod || 'month',
    areaValue: l.area?.value != null ? String(l.area.value) : '',
    areaUnit: l.area?.unit || 'sqft',
    amenities: (l.amenities || []).join(', '),
  });
  (TYPE_FIELDS[l.category] || []).forEach((f) => {
    if (l[f.name] != null) form.fields[f.name] = l[f.name];
  });
  const loc = l.location || {};
  Object.keys(form.location).forEach((k) => {
    if (loc[k] != null) form.location[k] = String(loc[k]);
  });
  const c = loc.coordinates?.coordinates;
  if (c) Object.assign(form.location, { longitude: String(c[0]), latitude: String(c[1]) });
  return form;
};

// form state -> API body. `category` is only sent on create (it cannot change afterwards).
export const toPayload = (f, { isEdit = false } = {}) => {
  const payload = {
    title: f.title.trim(),
    description: f.description.trim(),
    listingType: f.listingType,
    price: Number(f.price),
    priceNegotiable: f.priceNegotiable,
    amenities: f.amenities.split(',').map((s) => s.trim()).filter(Boolean),
  };
  if (!isEdit) payload.category = f.category;
  if (f.listingType === 'rent') payload.rentPeriod = f.rentPeriod;
  if (f.areaValue) payload.area = { value: Number(f.areaValue), unit: f.areaUnit };

  (TYPE_FIELDS[f.category] || []).forEach((field) => {
    const v = f.fields[field.name];
    if (field.type === 'boolean') payload[field.name] = Boolean(v);
    else if (v !== '' && v != null) payload[field.name] = field.type === 'number' ? Number(v) : v;
  });

  const location = {};
  Object.entries(f.location).forEach(([k, v]) => {
    if (v !== '') location[k] = ['ward', 'latitude', 'longitude'].includes(k) ? Number(v) : v.trim();
  });
  // backend needs latitude AND longitude together
  if (location.latitude == null || location.longitude == null) {
    delete location.latitude;
    delete location.longitude;
  }
  payload.location = location;
  return payload;
};

// Returns a list of problems for a step (empty = OK). Mirrors the backend rules so people see errors early.
export const validateStep = (step, f) => {
  const errors = [];
  if (step === 0) {
    if (!f.category) errors.push('Choose a property type.');
    if (!f.listingType) errors.push('Choose whether it is for sale or for rent.');
  }
  if (step === 1) {
    if (f.title.trim().length < 10) errors.push('Title needs at least 10 characters.');
    if (f.description.trim().length < 20) errors.push('Description needs at least 20 characters.');
    if (f.price === '' || Number(f.price) < 0) errors.push('Enter the price in rupees.');
    if (AREA_REQUIRED[f.category] && !(Number(f.areaValue) > 0)) errors.push('Enter the area.');
    (TYPE_FIELDS[f.category] || []).forEach((field) => {
      if (field.required && (f.fields[field.name] === undefined || f.fields[field.name] === '')) {
        errors.push(`${field.label} is required for a ${f.category}.`);
      }
    });
  }
  if (step === 2) {
    if (!f.location.district.trim()) errors.push('Enter the district.');
    if (!f.location.municipality.trim()) errors.push('Enter the municipality.');
    const hasLat = f.location.latitude !== '';
    const hasLng = f.location.longitude !== '';
    if (hasLat !== hasLng) errors.push('Enter both latitude and longitude, or leave both empty.');
  }
  return errors;
};
