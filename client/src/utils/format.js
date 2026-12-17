import { AREA_UNIT_LABEL } from './constants.js';

const nf = new Intl.NumberFormat('en-IN');
const trim = (x) => String(Math.round(x * 100) / 100);

export const formatPrice = (n) => `Rs ${nf.format(n)}`;

export const formatPriceShort = (n) => {
  if (n >= 1e7) return `Rs ${trim(n / 1e7)} Crore`;
  if (n >= 1e5) return `Rs ${trim(n / 1e5)} Lakh`;
  return formatPrice(n);
};

export const priceLabel = (l) =>
  formatPriceShort(l.price) + (l.listingType === 'rent' ? ` / ${l.rentPeriod || 'month'}` : '');

export const formatArea = (area) => (area?.value ? `${area.value} ${AREA_UNIT_LABEL[area.unit] || area.unit}` : null);

export const formatLocation = (loc = {}) =>
  [loc.locality, loc.municipality, loc.district].filter(Boolean).join(', ');

export const titleCase = (s = '') => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const timeAgo = (date) => {
  const seconds = Math.round((new Date(date) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const steps = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, secs] of steps) {
    if (Math.abs(seconds) >= secs) return rtf.format(Math.round(seconds / secs), unit);
  }
  return 'just now';
};

// Short facts shown on cards: "2 bed · 1 bath · 900 sq ft"
export const keyFacts = (l) => {
  const facts = [];
  if (l.bedrooms != null) facts.push(`${l.bedrooms} bed`);
  if (l.bathrooms != null) facts.push(`${l.bathrooms} bath`);
  if (l.landType) facts.push(titleCase(l.landType));
  const area = formatArea(l.area);
  if (area) facts.push(area);
  if (l.furnishing && !facts.includes(l.furnishing)) facts.push(titleCase(l.furnishing));
  return facts;
};
