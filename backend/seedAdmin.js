require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@learnhub.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('ADMIN_PASSWORD is required in the environment.');

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    console.log(`Admin ready: ${email}`);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'LearnHub Admin',
      email,
      password: await bcrypt.hash(password, 12),
      role: 'admin'
    });
    console.log(`Admin created: ${email}`);
  }
}

async function seedAdmin() {
  await connectDB();
  await ensureAdmin();
  await mongoose.disconnect();
}

if (require.main === module) {
  seedAdmin().catch(async (error) => {
    console.error(error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = ensureAdmin;
