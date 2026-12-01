const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const ACCESS_EXPIRE = '1d';
const REFRESH_EXPIRE = '7d';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable must be set in production');
    }
    return 'dev_only_jwt_secret_change_me';
  }
  return secret;
}

function getJwtRefreshSecret() {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_REFRESH_SECRET environment variable must be set in production');
    }
    return 'dev_only_refresh_secret_change_me';
  }
  return secret;
}

function generateAccessToken(id, role) {
  return jwt.sign({ id, role }, getJwtSecret(), { expiresIn: ACCESS_EXPIRE });
}

function generateRefreshToken(id, role) {
  return jwt.sign({ id, role }, getJwtRefreshSecret(), { expiresIn: REFRESH_EXPIRE });
}

function generateOrderToken(orderId) {
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(`order:${orderId}`)
    .digest('hex');
}

function verifyOrderToken(orderId, token) {
  if (!token || typeof token !== 'string') return false;
  const expected = generateOrderToken(orderId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  getJwtSecret,
  getJwtRefreshSecret,
  generateAccessToken,
  generateRefreshToken,
  generateOrderToken,
  verifyOrderToken,
};
