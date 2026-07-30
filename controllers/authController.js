const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authMiddleware');

// Optional Mongoose models with fallback memory store
let User, Otp;
try {
  User = require('../models/User');
  Otp = require('../models/Otp');
} catch (e) {
  // Graceful fallback
}

// In-memory fallback stores if MongoDB is not active
const memoryOtpStore = new Map();
const memoryUserStore = new Map();

/**
 * Generate 6-Digit Random OTP
 */
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP Endpoint
 */
exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    const otpCode = generateOtp();
    const cleanEmail = email.toLowerCase().trim();

    // Store OTP in MongoDB if connected, else memory store
    try {
      if (Otp && Otp.db && Otp.db.readyState === 1) {
        await Otp.deleteMany({ email: cleanEmail });
        await Otp.create({ email: cleanEmail, otp: otpCode });
      } else {
        memoryOtpStore.set(cleanEmail, { otp: otpCode, expires: Date.now() + 5 * 60 * 1000 });
      }
    } catch (err) {
      memoryOtpStore.set(cleanEmail, { otp: otpCode, expires: Date.now() + 5 * 60 * 1000 });
    }

    console.log(`[AUTH] OTP for ${cleanEmail}: ${otpCode}`);

    return res.status(200).json({
      success: true,
      message: `OTP sent successfully to ${cleanEmail}`,
      // For easy demo testing when email server is unconfigured
      demoOtp: otpCode 
    });
  } catch (error) {
    console.error('Error in sendOtp:', error);
    return res.status(500).json({ success: false, message: 'Server error while sending OTP.' });
  }
};

/**
 * Verify OTP Endpoint
 */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let isValid = false;

    try {
      if (Otp && Otp.db && Otp.db.readyState === 1) {
        const record = await Otp.findOne({ email: cleanEmail, otp });
        if (record) {
          isValid = true;
          await Otp.deleteMany({ email: cleanEmail });
        }
      } else {
        const record = memoryOtpStore.get(cleanEmail);
        if (record && record.otp === otp && record.expires > Date.now()) {
          isValid = true;
          memoryOtpStore.delete(cleanEmail);
        }
      }
    } catch (err) {
      const record = memoryOtpStore.get(cleanEmail);
      if (record && record.otp === otp && record.expires > Date.now()) {
        isValid = true;
        memoryOtpStore.delete(cleanEmail);
      }
    }

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code.' });
    }

    // Save or update user
    try {
      if (User && User.db && User.db.readyState === 1) {
        await User.findOneAndUpdate(
          { email: cleanEmail },
          { isVerified: true },
          { upsert: true, new: true }
        );
      } else {
        memoryUserStore.set(cleanEmail, { email: cleanEmail, isVerified: true });
      }
    } catch (e) {
      memoryUserStore.set(cleanEmail, { email: cleanEmail, isVerified: true });
    }

    // Sign JWT token
    const token = jwt.sign({ email: cleanEmail }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
      token,
      user: { email: cleanEmail }
    });
  } catch (error) {
    console.error('Error in verifyOtp:', error);
    return res.status(500).json({ success: false, message: 'Server error during OTP verification.' });
  }
};
