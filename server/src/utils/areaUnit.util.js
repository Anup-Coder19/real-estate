// Nepali land measurement units converted to square feet so listings can be filtered on one scale.
//   Terai:  1 Bigha = 20 Kattha = 400 Dhur
//   Hills:  1 Ropani = 16 Aana
export const SQFT_PER_UNIT = {
  sqft: 1,
  dhur: 182.25,
  kattha: 3645,
  bigha: 72900,
  aana: 342.25,
  ropani: 5476,
};

export const AREA_UNITS = Object.keys(SQFT_PER_UNIT);

export const toSqFt = (value, unit) => {
  const factor = SQFT_PER_UNIT[unit];
  if (!factor || value == null)
    {
        return undefined;
    } 
        
  return Math.round(Number(value) * factor * 100) / 100;
};
