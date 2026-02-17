const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

const { createError } = require('../utils/apiError');
const requestContext = require('../middleware/requestContext');
const errorHandler = require('../middleware/errorHandler');

test('error handler returns standardized payload for custom errors', async () => {
  const app = express();
  app.use(requestContext);
  app.get('/boom', (req, res, next) => next(createError(422, 'Bad payload', 'VALIDATION_ERROR')));
  app.use(errorHandler);

  const server = app.listen(0);
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/boom`);
    const body = await response.json();

    assert.equal(response.status, 422);
    assert.equal(body.success, false);
    assert.equal(body.code, 'VALIDATION_ERROR');
    assert.equal(body.message, 'Bad payload');
    assert.ok(typeof body.requestId === 'string' && body.requestId.length > 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
