const EARTH_RADIUS_KM = 6378.1;

// GeoJSON uses [longitude, latitude] order - easy to get backwards.
export const toGeoPoint = (latitude, longitude) => ({
  type: 'Point',
  coordinates: [Number(longitude), Number(latitude)],
});

// MongoDB $geoWithin condition for "listings within X km of this point".
export const withinRadius = (latitude, longitude, radiusKm = 5) => ({
  $geoWithin: { 
    $centerSphere: [[Number(longitude), Number(latitude)],
     radiusKm / EARTH_RADIUS_KM] 
},
});