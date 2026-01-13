const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protectOptional = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the token
            req.user = await User.findById(decoded.id).select('-password');

            // If user not found (deleted?), continue as guest
            if (!req.user) {
                // req.user remains undefined
            }
        } catch (error) {
            // Token invalid or expired? Continue as guest.
            // Using console.error might be noisy for expired tokens, so maybe just debug log
            // console.error("Optional Auth Token Error:", error.message);
        }
    }

    next();
};

module.exports = { protectOptional };
