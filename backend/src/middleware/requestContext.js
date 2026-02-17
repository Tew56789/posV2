const { randomUUID } = require('crypto');

const requestContext = (req, res, next) => {
  const incomingRequestId = req.get('x-request-id');
  const requestId = incomingRequestId || randomUUID();

  req.requestId = requestId;
  req.requestStartAt = process.hrtime.bigint();
  res.setHeader('x-request-id', requestId);

  next();
};

module.exports = requestContext;
