const rateLimit = require('express-rate-limit');

const vtonLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 Hour
    max: 5, // Limit each IP to 5 requests per windowMs
    message: {
        success: false,
        message: 'Too many try-on attempts from this IP, please try again after an hour.'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

module.exports = vtonLimiter;
