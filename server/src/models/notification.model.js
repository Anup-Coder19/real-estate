import mongoose from "mongoose";

const { Schema } = mongoose;
const notificationSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        type: {
            type: String, 
            enum: [
                "listing_submitted",
                "listing_approved",
                "listing_rejected",
                "new_message",
                "visit_requested",
                "visit_updated",
                "contact_request",
                "report",
            ],
            required: true,

        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            trim: true,
        },
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

notificationSchema.index(
    {
        user: 1,
        isRead: 1,
        createdAt: -1,
    }
);

export default mongoose.model('Notification', notificationSchema);