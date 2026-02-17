const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

const app = require('../app');
const requestContext = require('../middleware/requestContext');
const errorHandler = require('../middleware/errorHandler');
const { createRateLimiter } = require('../middleware/rateLimit');

test('health endpoint includes security headers', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('rate limiter returns 429 after configured threshold', async () => {
  const localApp = express();
  localApp.use(requestContext);
  localApp.use(
    '/limited',
    createRateLimiter({
      windowMs: 60 * 1000,
      max: 2,
      keyGenerator: () => 'fixed-test-key',
    })
  );
  localApp.get('/limited', (req, res) => {
    res.status(200).json({ success: true });
  });
  localApp.use(errorHandler);

  const server = localApp.listen(0);
  const { port } = server.address();

  try {
    const r1 = await fetch(`http://127.0.0.1:${port}/limited`);
    const r2 = await fetch(`http://127.0.0.1:${port}/limited`);
    const r3 = await fetch(`http://127.0.0.1:${port}/limited`);

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);

    const body = await r3.json();
    assert.equal(body.code, 'RATE_LIMIT_EXCEEDED');
    assert.ok(typeof body.requestId === 'string' && body.requestId.length > 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
