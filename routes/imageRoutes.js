const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const { verifyToken } = require('../middleware/authMiddleware');
const { imageGenRateLimiter } = require('../middleware/rateLimiter');

// POST /api/image/generate (Protected by JWT Auth & Rate Limiter)
router.post('/generate', verifyToken, imageGenRateLimiter, imageController.generateImage);

module.exports = router;
