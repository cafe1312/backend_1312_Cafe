const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { getJwtSecret } = require('../utils/tokenUtils');

async function protect(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    
    // Check if admin or customer
    if (decoded.role === 'admin') {
      const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });
      if (!admin) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }
      req.user = admin;
      req.user.role = 'admin';
    } else {
      return res.status(401).json({ success: false, message: 'This session is no longer supported' });
    }
    
    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
}

function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied: admin privilege required' });
  }
}

module.exports = { protect, adminOnly };
