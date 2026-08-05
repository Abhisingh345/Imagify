const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { otpRateLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/send-otp (Protected by rate limiter)
router.post('/send-otp', otpRateLimiter, authController.sendOtp);

// POST /api/auth/verify-otp
router.post('/verify-otp', authController.verifyOtp);

module.exports = router;
