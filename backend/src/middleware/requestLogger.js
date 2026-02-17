const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
  res.on('finish', () => {
    const durationNs = req.requestStartAt ? process.hrtime.bigint() - req.requestStartAt : 0n;
    const durationMs = Number(durationNs) / 1_000_000;

    logger.info('http_request', {
      event: 'http_request',
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl || req.url,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      userId: req.user?._id || null,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
  });

  next();
};

module.exports = requestLogger;
