import { Schema } from "mongoose";

import Listing, {
  FURNISHING,
  FACING,
  areaFields,
} from "./listing.model.js";

const houseSchema = new Schema({
  area: areaFields(true),

  bedrooms: {
    type: Number,
    min: 1,
    required: true,
  },

  bathrooms: {
    type: Number,
    min: 1,
    required: true,
  },

  floors: {
    type: Number,
    min: 1,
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

  roadWidthFt: {
    type: Number,
    min: 0,
  },

  builtYear: {
    type: Number,
    min: 1800,
    max: new Date().getFullYear(),
  },
});

export default Listing.discriminator(
  "HouseListing",
  houseSchema,
  "house"
);