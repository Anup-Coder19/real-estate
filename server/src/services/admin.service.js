import bcrypt from 'bcryptjs';
import { envConfig } from '../config/env.config.js';
import User from '../models/user.model.js';
import { endAllSessions } from './token.service.js';
import { normalizeEmail } from './auth.services.js';

// Runs when the server starts: the .env file decides who the admin is
export const syncAdmin = async () => {
  const email = normalizeEmail(envConfig.ADMIN.email);
  const { password, name } = envConfig.ADMIN;

  const admin = (await User.findOne({ email })) || new User({ email });
  const samePassword = admin.password && (await bcrypt.compare(password, admin.password));
  if (!samePassword) {
    admin.password = await bcrypt.hash(password, 10);
    await endAllSessions(admin._id); // password changed: log the admin out everywhere
  }
  Object.assign(admin, { name, role: 'admin', isAccountVerified: true, isActive: true });
  await admin.save();

  // switch off any other admin account (made earlier by the old script)
  const others = await User.find({ role: 'admin', _id: { $ne: admin._id } });
  for (const old of others) {
    Object.assign(old, { role: 'seeker', isActive: false });
    await old.save();
    await endAllSessions(old._id);
    console.log(`Old admin account switched off: ${old.email}`);
  }
  console.log(`Admin ready: ${email}`);
};
