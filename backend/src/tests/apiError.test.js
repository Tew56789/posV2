const test = require('node:test');
const assert = require('node:assert/strict');

const { ApiError, createError } = require('../utils/apiError');

test('createError builds an ApiError with all fields', () => {
  const err = createError(409, 'Conflict detected', 'CONFLICT', { field: 'name' });

  assert.ok(err instanceof ApiError);
  assert.equal(err.statusCode, 409);
  assert.equal(err.message, 'Conflict detected');
  assert.equal(err.code, 'CONFLICT');
  assert.deepEqual(err.details, { field: 'name' });
});

test('ApiError defaults to BAD_REQUEST code', () => {
  const err = new ApiError(500, 'Unexpected');

  assert.equal(err.statusCode, 500);
  assert.equal(err.code, 'BAD_REQUEST');
  assert.equal(err.details, null);
});
