import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { envConfig } from '../src/config/env.config.js';
import User from '../src/models/user.model.js';

const [, , name, email, password] = process.argv;

if (!name || !email || !password) {
  console.log('Usage: node scripts/createAdmin.js "Full Name" email@example.com Password123');
  process.exit(1);
}

await mongoose.connect(envConfig.MONGODB_URI, { dbName: 'basobasNepal' });

await User.findOneAndUpdate(
  { email },
  {
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: 'admin',
    isAccountVerified: true,
    isActive: true,
  },
  { upsert: true, setDefaultsOnInsert: true }
);

console.log(`Admin ready: ${email}`);
await mongoose.disconnect();