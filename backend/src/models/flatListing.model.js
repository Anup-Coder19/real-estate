import { Schema } from "mongoose";

import Listing, { FURNISHING, FACING, areaFields } from "./listing.model.js";

const flatSchema = new Schema({
  area: areaFields(true),

  bedrooms: {
    type: Number,
    min: 0,
    required: true,
  },

  bathrooms: {
    type: Number,
    min: 0,
    required: true,
  },

  floor: {
    type: Number,
    min: 0,
  },

  totalFloors: {
    type: Number,
    min: 0,
  },

  furnishing: {
    type: String,
    enum: FURNISHING,
  },

  parking: Boolean,

  facing: {
    type: String,
    enum: FACING,
  },

  builtYear: Number,
});

export default Listing.discriminator(
  "FlatListing",
  flatSchema,
  "flat"
);