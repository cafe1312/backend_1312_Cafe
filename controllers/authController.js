const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { generateAccessToken, generateRefreshToken, getJwtRefreshSecret } = require('../utils/tokenUtils');

// Admin Login
async function adminLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const admin = await prisma.admin.findUnique({ where: { username } });

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken(admin.id, admin.role);
    const refreshToken = generateRefreshToken(admin.id, admin.role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Admin Register (used for initial setup/seeding)
async function adminRegister(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const existingAdmin = await prisma.admin.findUnique({ where: { username } });
    if (existingAdmin) {
      return res.status(400).json({ success: false, message: 'Admin username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const admin = await prisma.admin.create({
      data: {
        username,
        passwordHash,
        role: 'admin',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Admin registered successfully',
      user: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Retired: accepting a phone number alone never proves account ownership.
function customerAuth(req, res) {
  return res.status(410).json({
    success: false,
    message: 'Phone-only sign-in is no longer supported. You can check out as a guest and track your order using its private token.',
  });
}

// Refresh Token Flow
async function refreshToken(req, res, next) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token is required' });
    }

    const decoded = jwt.verify(token, getJwtRefreshSecret());

    // Reject legacy customer tokens issued before identity verification existed.
    if (decoded.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'This session is no longer supported' });
    }
    const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    // Create new access token
    const accessToken = generateAccessToken(decoded.id, decoded.role);

    res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
}

module.exports = {
  adminLogin,
  adminRegister,
  customerAuth,
  refreshToken,
};
