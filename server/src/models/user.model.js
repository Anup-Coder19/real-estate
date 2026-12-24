import mongoose from 'mongoose';
const { Schema } = mongoose;

export const ROLES = Object.freeze({
    SEEKER: 'seeker',
    LANDLORD: 'landlord',
    AGENT: 'agent',      // new
    ADMIN: 'admin',
});

export const LISTER_ROLES = [ROLES.LANDLORD, ROLES.AGENT, ROLES.ADMIN]; // agent added

const userSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: Object.values(ROLES),
        default: ROLES.SEEKER
    },
    isAccountVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLoginAt: Date
}, { timestamps: true });

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export default UserModel;