const { validateUserFromHeader } = require('../utils/authUtils');

const protectOptional = async (req, res, next) => {
    // If auth header exists, try to validate it.
    // If valid, attach user. If invalid/expired, ignore and proceed as guest (user=null).
    if (req.headers.authorization) {
        try {
            const user = await validateUserFromHeader(req.headers.authorization, false);
            if (user) {
                req.user = user;
            }
        } catch {
            // Check if it's just an invalid token or something else?
            // validateUserFromHeader(..., false) should only throw if something is really wrong,
            // or return null for typical auth failures.
            // In optional auth, we generally suppress errors unless debugging.
        }
    }
    next();
};

module.exports = { protectOptional };

