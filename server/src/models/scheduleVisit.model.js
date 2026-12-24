import mongoose from "mongoose";

const { Schema } = mongoose;

//Allowed visit statuses
export const VISIT_STATUS = [
    "pending",
    "confirmed",
    "declined",
    "cancelled",
    "completed",
];

// Schedule Visit Schema
const scheduleVisitSchema = new Schema(
    {
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
        },
        seeker: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,

        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        preferredDate: {
            type: Date,
            required: true,

        },
        preferredTime: {
            type: String,
            trim: true,
        },

        note: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        status: {
            type: String,
            enum: VISIT_STATUS,
            default: "pending",
        },

    },
    {
        timestamps: true,
    }
);

// Export Schedule Visit Model
const ScheduleVisit = mongoose.model.ScheduleVisit || mongoose.model("scheduleVisit", scheduleVisitSchema);
export default ScheduleVisit;
