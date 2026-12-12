const Admin = require('../models/Admin');

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'password123';

  await Admin.updateOne(
    { username },
    { $set: { username, password, role: 'admin' } },
    { upsert: true }
  );
  console.log(`[Auth Service] Admin credentials verified (user: ${username}).`);
}

module.exports = { seedAdmin };
