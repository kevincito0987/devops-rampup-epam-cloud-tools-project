const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be defined in production');
}

const SECRET_KEY = JWT_SECRET || 'dev-secret-change-in-prod';

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.trim().split(/\s+/);

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication token required' });
  }

  try {
    const payload = jwt.verify(token, SECRET_KEY, {
      algorithms: ['HS256'],
    });

    const userId = Number(payload.sub);
    if (!payload.sub || !Number.isInteger(userId) || userId <= 0 || !payload.exp) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    req.user = {
      id: userId,
      email: payload.email,
      role: payload.role,
      expiresAt: payload.exp * 1000,
    };

    return next();
  } catch (error) {
    if (error && error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expired',
        code: 'TOKEN_EXPIRED',
        expiredAt: error.expiredAt,
      });
    }

    return res.status(401).json({
      message: 'Invalid token',
      code: 'INVALID_TOKEN',
    });
  }
}

module.exports = {
  authenticateToken,
};