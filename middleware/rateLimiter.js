const rateLimit = require('express-rate-limit');

// Rate limiter for OTP requests (Max 3 OTP requests per 10 minutes per IP)
const otpRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5,
  message: {
    success: false,
    message: 'Too many OTP requests from this IP. Please try again after 10 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter for Image Generation API (Max 10 image generations per minute per IP)
const imageGenRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10,
  message: {
    success: false,
    message: 'Rate limit exceeded: You can only generate up to 10 AI images per minute.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  otpRateLimiter,
  imageGenRateLimiter
};
