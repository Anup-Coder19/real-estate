import { Schema } from "mongoose";

import Listing, {
  FURNISHING,
  areaFields,
} from "./listing.model.js";

const roomSchema = new Schema({
  area: areaFields(false),

  furnishing: {
    type: String,
    enum: FURNISHING,
  },

  attachedBathroom: Boolean,

  preferredTenant: {
    type: String,
    enum: ["family", "student", "professional", "any"],
  },

  floor: {
    type: Number,
    min: 0,
  },

  parking: Boolean,
});

export default Listing.discriminator(
  "RoomListing",
  roomSchema,
  "room"
);