const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { getJwtSecret, verifyOrderToken } = require('../utils/tokenUtils');

// A phone number or sequential order ID is not proof of ownership.
async function orderAccess(req, res, next) {
  try {
    const bearer = req.headers.authorization?.split(' ');
    if (bearer?.[0] === 'Bearer' && bearer[1]) {
      try {
        const decoded = jwt.verify(bearer[1], getJwtSecret());
        if (decoded.role === 'admin' && await prisma.admin.findUnique({ where: { id: decoded.id } })) {
          req.isOrderAdmin = true;
          return next();
        }
      } catch {
        // An invalid admin token may still accompany a valid order token.
      }
    }
    const token = req.headers['x-tracking-token'] || req.body?.trackingToken;
    if (verifyOrderToken(Number(req.params.id), token)) return next();
    return res.status(403).json({ success: false, message: 'A valid order tracking token is required' });
  } catch (error) {
    next(error);
  }
}

module.exports = { orderAccess };
