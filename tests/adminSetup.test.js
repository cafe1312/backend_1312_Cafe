const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { setupAdmin } = require('../utils/adminSetup');
const original = { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD };
afterEach(() => {
  for (const [key, value] of Object.entries({ ADMIN_USERNAME: original.username, ADMIN_PASSWORD: original.password })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('admin setup requires explicit credentials before touching the database', async () => {
  delete process.env.ADMIN_USERNAME;
  delete process.env.ADMIN_PASSWORD;
  await assert.rejects(setupAdmin({}), /Set ADMIN_USERNAME/);
  process.env.ADMIN_USERNAME = 'owner';
  process.env.ADMIN_PASSWORD = 'short';
  await assert.rejects(setupAdmin({}), /Set ADMIN_USERNAME/);
});
test('reseeding preserves existing admin passwords', async () => {
  process.env.ADMIN_USERNAME = 'owner';
  process.env.ADMIN_PASSWORD = 'test-configured-password';
  await setupAdmin({ admin: { findUnique: async () => ({ id: 1 }) } });
});
test('explicit credential rotation hashes the configured password', async () => {
  process.env.ADMIN_USERNAME = 'owner';
  process.env.ADMIN_PASSWORD = 'test-configured-password';
  let saved;
  await setupAdmin({ admin: { findUnique: async () => ({ id: 1 }), upsert: async data => { saved = data; } } }, { rotatePassword: true });
  assert.equal(saved.where.username, 'owner');
  assert.notEqual(saved.update.passwordHash, process.env.ADMIN_PASSWORD);
  assert.equal(await bcrypt.compare(process.env.ADMIN_PASSWORD, saved.update.passwordHash), true);
});
