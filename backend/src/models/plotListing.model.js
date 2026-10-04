import { Schema } from "mongoose";

import Listing, {
  LAND_TYPES,
  FACING,
  areaFields,
} from "./listing.model.js";

const plotSchema = new Schema({
  area: areaFields(true),

  landType: {
    type: String,
    enum: LAND_TYPES,
    required: true,
  },

  roadWidthFt: {
    type: Number,
    min: 0,
  },

  facing: {
    type: String,
    enum: FACING,
  },
});

export default Listing.discriminator(
  "PlotListing",
  plotSchema,
  "plot"
);