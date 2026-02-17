const { validationResult } = require('express-validator');
const { createError } = require('../utils/apiError');

const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    return next(
      createError(
        400,
        'Validation failed',
        'VALIDATION_ERROR',
        errors.array({ onlyFirstError: true })
      )
    );
  },
];

module.exports = { validate };

