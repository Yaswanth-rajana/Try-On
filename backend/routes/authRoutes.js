const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { signup, login, googleAuth, forgotPassword, resetPassword, generate2FA, verify2FA, validate2FA, logout, refreshToken, deleteAccount } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs
    message: { message: 'Too many attempts, please try again after 15 minutes' }
});

const { check } = require('express-validator');

// Signup Validation
router.post(
    '/signup',
    authLimiter,
    [
        check('name', 'Name is required').not().isEmpty(),
        check('email', 'Please include a valid email').isEmail(),
        check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    ],
    signup
);

// Login Validation
router.post(
    '/login',
    authLimiter,
    [
        check('email', 'Please include a valid email').isEmail(),
        check('password', 'Password is required').exists(),
    ],
    login
);

router.post('/google', authLimiter, googleAuth);

router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:resetToken', authLimiter, resetPassword);

router.post('/2fa/generate', protect, generate2FA);
router.post('/2fa/verify', protect, verify2FA);
router.post('/2fa/validate', authLimiter, validate2FA);

router.post('/logout', logout);
router.delete('/delete-account', protect, deleteAccount);
router.get('/refresh', refreshToken);

module.exports = router;
