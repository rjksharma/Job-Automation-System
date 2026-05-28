import jwt from 'jsonwebtoken';

/**
 * Authentication Middleware
 * Verifies JWT tokens and protects routes
 */

export const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Error Handling Middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Validation Error Middleware
 */
export const validationErrorHandler = (err, req, res, next) => {
  if (err.array && typeof err.array === 'function') {
    const errors = err.array();
    return res.status(400).json({
      error: 'Validation failed',
      details: errors,
    });
  }
  next(err);
};

/**
 * File Upload Validation Middleware
 */
export const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided' });
  }

  const maxFileSize = process.env.MAX_FILE_SIZE || 5242880; // 5MB default
  if (req.file.size > maxFileSize) {
    return res.status(400).json({ error: 'File size exceeds limit' });
  }

  next();
};

/**
 * Rate Limiting Middleware
 */
export const rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const userRequests = requests.get(key) || [];

    // Remove old requests outside the window
    const recentRequests = userRequests.filter((time) => now - time < windowMs);

    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests' });
    }

    recentRequests.push(now);
    requests.set(key, recentRequests);
    next();
  };
};
