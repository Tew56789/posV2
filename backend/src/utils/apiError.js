class ApiError extends Error {
  constructor(statusCode, message, code = 'BAD_REQUEST', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

const createError = (statusCode, message, code, details) =>
  new ApiError(statusCode, message, code, details);

module.exports = {
  ApiError,
  createError,
};

