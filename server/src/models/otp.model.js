import mongoose from 'mongoose';
const { Schema } = mongoose;

export const OTP_PURPOSES = ['signup', 'reset', 'admin2fa'];

const otpSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, enum: OTP_PURPOSES, required: true },
    codeHash: { type: String, default: null },   // null while locked out
    attempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastSentAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

otpSchema.index({ email: 1, purpose: 1 }, { unique: true });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // MongoDB deletes the doc after expiresAt

const Otp = mongoose.models.Otp || mongoose.model('Otp', otpSchema);
export default Otp;