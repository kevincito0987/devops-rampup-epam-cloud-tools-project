const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const userController = require('../controllers/userController');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication token required' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

router.post('/login', userController.login);

router.get('/me', authenticateToken, userController.getMe);
router.put('/me', authenticateToken, userController.updateUser);
router.patch('/me', authenticateToken, userController.updateUser);
router.delete('/me', authenticateToken, userController.deleteUser);

router.get('/search', authenticateToken, userController.searchUsers);

router.get('/', authenticateToken, userController.listUsers);
router.post('/', authenticateToken, userController.createUser);
router.get('/:id', authenticateToken, userController.getUserById);
router.put('/:id', authenticateToken, userController.updateUser);
router.patch('/:id', authenticateToken, userController.updateUser);
router.delete('/:id', authenticateToken, userController.deleteUser);

module.exports = router;