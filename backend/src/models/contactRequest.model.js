import mongoose from 'mongoose';

const {schema} = mongoose;

export const CONTACT_STATUS = [ 'new', 'contacted', 'closed'];

const contactRequestSchema = new schema(
    {
    listing: { type: schema.Types.ObjectId, ref: 'Listing', required: true },
    from: { type: schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['inquiry', 'call_back'], default: 'inquiry' },
    name: {type: String, required: true, trim:true},
    phone:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true},
    message:{type:String,trim:true, maxlength:1000 },
    status: { type: String, enum: CONTACT_STATUS, default: 'new' },
    },
    { timestamps: true }
);
const ContactRequest = mongoose.model.contactRequest || mongoose.model('contactRequest', contactRequestSchema);
export default ContactRequest;