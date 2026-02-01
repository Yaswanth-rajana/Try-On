const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/index');
const { ERR_AUTH_FAIL } = config.errors;
const logger = require('../utils/logger');

/**
 * Validates the Authorization header and retrieves the user.
 * @param {string} authHeader - The Authorization header from the request
 * @param {boolean} [required=true] - Whether authentication is required. If false, returns null instead of throwing on some errors.
 * @returns {Promise<User|null>} - The user object if authenticated, or null/throws error.
 */
const validateUserFromHeader = async (authHeader, required = true) => {
    if (authHeader && authHeader.startsWith('Bearer')) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const user = await User.findById(decoded.id).select('-password');

            if (required && !user) {
                throw new Error('User not found'); // Will be caught by caller
            }

            return user;
        } catch (error) {
            if (required) {
                logger.error(`Auth failed: ${error.message}`);
                throw new Error(ERR_AUTH_FAIL);
            }
            // If not required, we can return null to signify guest/invalid
            return null;
        }
    }

    if (required) {
        throw new Error('No token provided');
    }

    return null;
};

module.exports = {
    validateUserFromHeader
};
