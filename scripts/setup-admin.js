require('dotenv').config();
const prisma = require('../config/db');
const { setupAdmin } = require('../utils/adminSetup');

setupAdmin(prisma, { rotatePassword: true })
  .then(() => console.log('Admin credentials updated. No password was logged.'))
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
