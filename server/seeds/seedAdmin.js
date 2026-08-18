import '../config/env.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { config } from '../config/env.js';

export async function seedAdmin() {
  const existing = await User.findOne({ email: config.admin.email });
  if (existing) {
    console.log(`ℹ️  Admin already exists: ${config.admin.email}`);
    return;
  }

  await User.create({
    name: 'Medi Maps Admin',
    email: config.admin.email,
    password: config.admin.password,
    role: 'admin',
    isActive: true,
  });

  console.log(`✅ Admin user created: ${config.admin.email}`);
  console.log(`   Password: ${config.admin.password}`);
  console.log(`   ⚠️  Change this password after first login!`);
}

if (process.argv[1].includes('seedAdmin')) {
  mongoose.connect(config.mongoUri).then(async () => {
    await seedAdmin();
    await mongoose.disconnect();
  });
}
