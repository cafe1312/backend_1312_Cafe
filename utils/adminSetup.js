const bcrypt = require('bcryptjs');

async function setupAdmin(prisma, { rotatePassword = false } = {}) {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || username.length < 4 || !password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set ADMIN_USERNAME (at least 4 characters) and ADMIN_PASSWORD (at least 12 characters, at most 72 UTF-8 bytes).');
  }
  const existing = await prisma.admin.findUnique({ where: { username } });
  if (existing && !rotatePassword) return;
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash, role: 'admin' },
  });
}

module.exports = { setupAdmin };
