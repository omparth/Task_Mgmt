const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error(
      'Please set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables.'
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      if (existingUser.role === 'ADMIN') {
        console.log(`Admin account already exists for ${normalizedEmail}`);
      } else {
        console.error(
          `A non-admin user already exists with email ${normalizedEmail}. Use a different ADMIN_EMAIL.`
        );
        process.exitCode = 1;
      }
      return;
    }

    const admin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'ADMIN',
    });

    console.log(`Initial Admin account created: ${admin.email} (role: ${admin.role})`);
  } catch (error) {
    console.error('Error seeding admin account:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
