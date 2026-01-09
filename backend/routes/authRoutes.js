const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { signup, login, googleAuth, forgotPassword, resetPassword } = require('../controllers/authController');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs
    message: 'Too many login attempts, please try again after 15 minutes'
});

const { check } = require('express-validator');

// Signup Validation
router.post(
    '/signup',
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
    [
        check('email', 'Please include a valid email').isEmail(),
        check('password', 'Password is required').exists(),
    ],
    authLimiter,
    login
);

router.post('/google', googleAuth);

router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:resetToken', resetPassword);

module.exports = router;
