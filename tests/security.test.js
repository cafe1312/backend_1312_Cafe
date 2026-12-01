const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

process.env.JWT_SECRET = 'test-only-access-secret-not-for-deployment';
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-not-for-deployment';

// HTTP integration tests with an isolated repository: never connect to the cafe DB.
let order;
let customerWrites;
let adminExists = true;
const customer = { id: 7, name: 'Original customer', phone: '9876543210', address: 'Private saved address' };
const prisma = {
  admin: { findUnique: async () => adminExists ? { id: 1, role: 'admin' } : null },
  customer: {
    upsert: async (args) => {
      customerWrites.push(args);
      return { ...customer };
    },
  },
  product: { findMany: async () => [{ id: 1, name: 'Coffee', price: 50, available: true }] },
  order: {
    create: async ({ data }) => {
      order = { id: 42, createdAt: new Date(), ...data, items: data.items.create, customer: { ...customer } };
      return structuredClone(order);
    },
    findUnique: async () => structuredClone(order),
    update: async ({ data }) => {
      Object.assign(order, data);
      return structuredClone(order);
    },
  },
  $transaction: async fn => fn(prisma),
};
require.cache[require.resolve('../config/db')] = { exports: prisma };
require.cache[require.resolve('../utils/distance')] = { exports: { calculateRoadDistance: async () => 2 } };
const originalRead = fs.readFileSync;
fs.readFileSync = function (file, ...args) {
  if (String(file) === path.resolve(__dirname, '../data/settings.json')) {
    return JSON.stringify({ taxPercentage: 0, shopLatitude: 19, shopLongitude: 72, deliveryRangeKm: 10, deliveryChargePerKm: 5 });
  }
  return originalRead.call(this, file, ...args);
};

const { generateAccessToken, generateRefreshToken, generateOrderToken } = require('../utils/tokenUtils');
const app = express();
app.use(express.json());
app.use('/orders', require('../routes/orders'));
app.use('/auth', require('../routes/auth'));
app.use('/customers', require('../routes/customers'));
app.use((error, req, res, next) => res.status(500).json({ success: false, message: error.message }));
let server;
let base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  fs.readFileSync = originalRead;
  await new Promise(resolve => server.close(resolve));
});
beforeEach(() => {
  adminExists = true;
  customerWrites = [];
  order = { id: 42, customerId: 7, customer: { ...customer }, status: 'PENDING', paymentStatus: 'PENDING', createdAt: new Date(), totalAmount: 100, items: [] };
});

async function request(url, { method = 'GET', body, headers = {} } = {}) {
  const response = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}
const payload = { name: 'Guest', phone: '9876543210', paymentMethod: 'CARD', items: [{ productId: 1, quantity: 2 }] };
const adminHeaders = () => ({ Authorization: `Bearer ${generateAccessToken(1, 'admin')}` });
const guestHeaders = () => ({ 'x-tracking-token': generateOrderToken(42) });

for (const method of ['CASH', 'CARD', 'UPI', 'card']) {
  test(`${method} checkout cannot claim payment or set its own price`, async () => {
    const result = await request('/orders', { method: 'POST', body: { ...payload, paymentMethod: method, paymentStatus: 'PAID', totalAmount: 1 } });
    assert.equal(result.status, 201);
    assert.equal(result.body.order.paymentStatus, 'PENDING');
    assert.equal(result.body.order.paymentMethod, method.toUpperCase());
    assert.equal(result.body.order.totalAmount, 100);
    assert.equal(result.body.order.customer, undefined);
    assert.equal(result.body.order.customerId, undefined);
    assert.equal(result.body.trackingToken, generateOrderToken(42));
    assert.deepEqual(customerWrites[0].update, {});
  });
}
test('invalid products do not create or change customer records', async () => {
  const result = await request('/orders', { method: 'POST', body: { ...payload, items: [{ productId: 99, quantity: 1 }] } });
  assert.equal(result.status, 404);
  assert.equal(customerWrites.length, 0);
});
test('phone-only sign-in cannot issue tokens', async () => {
  const result = await request('/auth/customer', { method: 'POST', body: { phone: customer.phone } });
  assert.equal(result.status, 410);
  assert.equal(result.body.accessToken, undefined);
});
test('legacy customer refresh tokens are rejected', async () => {
  const result = await request('/auth/refresh', { method: 'POST', body: { token: generateRefreshToken(7, 'customer') } });
  assert.equal(result.status, 401);
});
test('public callers cannot register admins, even on an uninitialized database', async () => {
  adminExists = false;
  const result = await request('/auth/admin/register', { method: 'POST', body: { username: 'attacker', password: 'long-enough-password' } });
  assert.equal(result.status, 401);
});
test('phone number alone cannot read or edit customer profiles', async () => {
  const result = await request('/customers', { method: 'POST', body: { name: 'Changed', phone: customer.phone } });
  assert.equal(result.status, 401);
  assert.equal(customerWrites.length, 0);
});
test('order details, tracking, and cancellation require an order token', async () => {
  for (const [url, method] of [['/orders/42', 'GET'], ['/orders/42/track', 'GET'], ['/orders/42/cancel', 'POST']]) {
    assert.equal((await request(url, { method })).status, 403);
    assert.equal((await request(url, { method, headers: { 'x-tracking-token': generateOrderToken(41) } })).status, 403);
  }
});
test('order token permits details without exposing the customer profile', async () => {
  const result = await request('/orders/42', { headers: guestHeaders() });
  assert.equal(result.status, 200);
  assert.equal(result.body.order.customer, undefined);
  assert.equal(result.body.order.customerId, undefined);
  assert.equal((await request('/orders/42/track', { headers: guestHeaders() })).status, 200);
});
test('valid order token can cancel during the cancellation window', async () => {
  const result = await request('/orders/42/cancel', { method: 'POST', body: { trackingToken: generateOrderToken(42) } });
  assert.equal(result.status, 200);
  assert.equal(result.body.order.status, 'CANCELLED');
});
test('admin can confirm payment without changing order status', async () => {
  order.createdAt = new Date(Date.now() - 20000);
  const result = await request('/orders/42/status', { method: 'PUT', headers: adminHeaders(), body: { paymentStatus: 'PAID' } });
  assert.equal(result.status, 200);
  assert.equal(result.body.order.paymentStatus, 'PAID');
  assert.equal(result.body.order.status, 'PENDING');
});
test('invalid payment states and empty updates are rejected', async () => {
  for (const body of [{ paymentStatus: 'anything' }, {}]) {
    const result = await request('/orders/42/status', { method: 'PUT', headers: adminHeaders(), body });
    assert.equal(result.status, 400);
    assert.equal(order.paymentStatus, 'PENDING');
  }
});
test('guest and deleted-admin tokens cannot confirm payments or read as admin', async () => {
  assert.equal((await request('/orders/42/status', { method: 'PUT', headers: guestHeaders(), body: { paymentStatus: 'PAID' } })).status, 401);
  adminExists = false;
  assert.equal((await request('/orders/42', { headers: adminHeaders() })).status, 403);
});
