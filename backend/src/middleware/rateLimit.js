const { createError } = require('../utils/apiError');

const buckets = new Map();

const toIp = (req) => req.ip || req.connection?.remoteAddress || 'unknown';

const cleanupExpired = (now) => {
  for (const [key, value] of buckets.entries()) {
    if (value.resetAt <= now) {
      buckets.delete(key);
    }
  }
};

const createRateLimiter = ({
  windowMs = 60 * 1000,
  max = 120,
  keyGenerator = (req) => `${toIp(req)}:${req.baseUrl || ''}`,
} = {}) => {
  return (req, res, next) => {
    const now = Date.now();
    cleanupExpired(now);

    const key = keyGenerator(req);
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    existing.count += 1;

    if (existing.count > max) {
      const retryAfterSec = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(retryAfterSec, 1)));
      return next(
        createError(429, 'Too many requests. Please try again later.', 'RATE_LIMIT_EXCEEDED', {
          retryAfterSec: Math.max(retryAfterSec, 1),
        })
      );
    }

    return next();
  };
};

module.exports = {
  createRateLimiter,
};
