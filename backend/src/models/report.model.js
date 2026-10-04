import mongoose from "mongoose";

const { Schema } = mongoose;

export const REPORT_REASONS = [
    'fake_listing',
    'wrong_price',
    'wrong_contact',
    'already_sold',
    'inappropriate',
    'other',

];

export const REPORT_STATUS = ['open', 'resolved', 'dismissed'];

const reportSchema = new Schema(
    {
        reporter: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        listing: {
            type: Schema.Types.ObjectId,
            ref: 'Listing',
            required: true
        },
        reason: {
            type: String,
            enum: REPORT_REASONS,
            required: true
        },
        description: {
            type: String,
            trim: true,
            maxLength: 1000
        },
        status: {
            type: String,
            enum: REPORT_STATUS,
            default: 'open',
            index: true
        },
        resolvedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        },
        resolutionNote: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true, 
    }
);
reportSchema.index({ reporter: 1, listing: 1}, {unique: true});
export default mongoose.model('Report', reportSchema);

