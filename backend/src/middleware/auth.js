const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../utils/apiError');

exports.protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Verify token exists
    if (!token) {
      throw createError(401, 'Not authorized to access this route', 'UNAUTHORIZED');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      throw createError(404, 'No user found with this id', 'USER_NOT_FOUND');
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error && error.statusCode) {
      return next(error);
    }
    return next(createError(401, 'Not authorized to access this route', 'UNAUTHORIZED'));
  }
};

// Role-based access control
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        createError(403, 'User role is not authorized to access this route', 'FORBIDDEN')
      );
    }
    return next();
  };
};
