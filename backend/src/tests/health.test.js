const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../app');

test('GET /api/health returns success payload and request id', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.message, 'Server is running');
    assert.ok(typeof body.requestId === 'string' && body.requestId.length > 0);

    const headerRequestId = response.headers.get('x-request-id');
    assert.equal(headerRequestId, body.requestId);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('unknown route returns standardized 404 payload', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/does-not-exist`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.code, 'ROUTE_NOT_FOUND');
    assert.equal(body.message, 'Route not found');
    assert.ok(typeof body.requestId === 'string' && body.requestId.length > 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
