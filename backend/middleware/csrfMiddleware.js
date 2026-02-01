const crypto = require('crypto');
const logger = require('../utils/logger');

const csrfProtection = (req, res, next) => {
    // 0. Exclude VTON route bypass removed for security
    // if (req.originalUrl.includes('/vton/generate')) { ... }


    // 1. Check for existing CSRF token in cookie
    let csrfToken = req.cookies['XSRF-TOKEN'];

    // 2. If no token, generate one and set cookie (Non-HttpOnly so client can read it)
    if (!csrfToken) {
        csrfToken = crypto.randomBytes(32).toString('hex');
        res.cookie('XSRF-TOKEN', csrfToken, {
            httpOnly: false, // Critical: Client needs to read this to send in header
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
            path: '/'
        });
    }

    // 3. For safe methods, just proceed (cookie is now set/confirmed)
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    // 4. For unsafe methods (POST, PUT, DELETE), verify header matches cookie
    const csrfHeader = req.headers['x-xsrf-token'];

    // Debugging logs
    if (!csrfHeader || csrfHeader !== csrfToken) {
        logger.warn(`[CSRF Error] Method: ${req.method}, URL: ${req.originalUrl}`);
        logger.warn(`[CSRF Error] Cookie Token: ${csrfToken}`);
        logger.warn(`[CSRF Error] Header Token: ${csrfHeader}`);
        return res.status(403).json({ message: 'Invalid CSRF Token' });
    }

    next();
};

module.exports = csrfProtection;
