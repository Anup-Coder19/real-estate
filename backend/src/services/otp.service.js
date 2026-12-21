import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import Otp from '../models/otp.model.js';
import ApiError from '../utils/apiError.util.js';
import { sendOtpEmail } from './mail.service.js';

export const OTP_TTL_MS = 5 * 60 * 1000;        // a code lives 5 minutes
export const MAX_ATTEMPTS = 5;                  // wrong guesses allowed
export const LOCK_MS = 15 * 60 * 1000;          // lock-out after the 5th wrong guess
export const RESEND_COOLDOWN_MS = 60 * 1000;    // minimum gap between two emails

const lockedError = (lockedUntil) => {
  const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
  return new ApiError(429, `Too many wrong attempts. Please try again after ${minutes} minute${minutes === 1 ? '' : 's'}.`);
};

export const issueOtp = async ({ email, purpose, name }) => {
  const now = Date.now();
  let doc = await Otp.findOne({ email, purpose });

  if (doc?.lockedUntil && doc.lockedUntil.getTime() > now) throw lockedError(doc.lockedUntil);

  if (doc && doc.expiresAt.getTime() <= now) {   // stale record the TTL job has not removed yet
    await Otp.deleteOne({ _id: doc._id });
    doc = null;
  }

  if (doc) {
    const wait = RESEND_COOLDOWN_MS - (now - doc.lastSentAt.getTime());
    if (wait > 0) throw new ApiError(429, `Please wait ${Math.ceil(wait / 1000)} seconds before asking for a new code.`);
  } else {
    doc = new Otp({ email, purpose });
  }

  const code = String(crypto.randomInt(100000, 1000000)); // secure 6 digits
  doc.codeHash = await bcrypt.hash(code, 10);
  doc.expiresAt = new Date(now + OTP_TTL_MS);
  doc.lastSentAt = new Date(now);               // attempts are NOT reset, so resend cannot buy extra guesses
  await doc.save();

  try {
    await sendOtpEmail({ to: email, name, code, purpose });
  } catch (err) {
    await Otp.deleteOne({ _id: doc._id });      // nothing was delivered, so do not block the next try
    throw err;
  }
};

export const verifyOtp = async ({ email, purpose, code }) => {
  const now = Date.now();
  // $inc is atomic: parallel requests cannot squeeze in more than 5 guesses
  const doc = await Otp.findOneAndUpdate({ email, purpose }, { $inc: { attempts: 1 } }, { new: true });

  if (!doc) throw new ApiError(400, 'This code has expired. Please request a new one.');
  if (doc.lockedUntil && doc.lockedUntil.getTime() > now) throw lockedError(doc.lockedUntil);
  if (!doc.codeHash || doc.expiresAt.getTime() <= now) {
    throw new ApiError(400, 'This code has expired. Please request a new one.');
  }

  const lock = async () => {
    const lockedUntil = new Date(now + LOCK_MS);
    await Otp.updateOne({ _id: doc._id }, { $set: { codeHash: null, lockedUntil, expiresAt: lockedUntil } });
    return lockedError(lockedUntil);
  };

  if (doc.attempts > MAX_ATTEMPTS) throw await lock();

  if (!(await bcrypt.compare(code, doc.codeHash))) {
    if (doc.attempts >= MAX_ATTEMPTS) throw await lock();
    const left = MAX_ATTEMPTS - doc.attempts;
    throw new ApiError(400, `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left.`);
  }

  await Otp.deleteOne({ _id: doc._id }); // single use: gone from the database
};