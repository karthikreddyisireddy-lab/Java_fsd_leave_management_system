require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  const { MONGO_URI, MANAGER_NAME, MANAGER_EMAIL, MANAGER_PASSWORD } = process.env;
  if (!MANAGER_EMAIL || !MANAGER_PASSWORD || MANAGER_PASSWORD.length < 8) {
    throw new Error('Set MANAGER_EMAIL and MANAGER_PASSWORD (8+ characters) in .env');
  }
  await mongoose.connect(MONGO_URI);
  if (await User.exists({ email: MANAGER_EMAIL.toLowerCase() })) {
    console.log('An account with this email already exists. Nothing changed.');
  } else {
    await User.create({ name: MANAGER_NAME || 'Manager', email: MANAGER_EMAIL, password: await bcrypt.hash(MANAGER_PASSWORD, 10), role: 'MANAGER', leaveBalance: 0 });
    console.log('Manager created');
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
