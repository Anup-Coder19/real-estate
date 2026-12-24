import mongoose from 'mongoose';

const { Schema } = mongoose;

export const CONTACT_STATUS = ['new', 'contacted', 'closed'];

const contactRequestSchema = new Schema(
  {
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
    from: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['inquiry', 'call_back'], default: 'inquiry' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: CONTACT_STATUS, default: 'new' },
  },
  { timestamps: true }
);

const ContactRequest = mongoose.models.ContactRequest || mongoose.model('ContactRequest', contactRequestSchema);
export default ContactRequest;