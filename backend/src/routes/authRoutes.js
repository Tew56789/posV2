const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 20 });
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => `${req.ip}:login`,
});

router.post('/register', authLimiter, register);
router.post('/login', loginLimiter, login);
router.get('/me', protect, getMe);

module.exports = router;
