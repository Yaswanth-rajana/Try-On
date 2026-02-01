const { validateUserFromHeader } = require('../utils/authUtils');
const config = require('../config/index');
const { ERR_AUTH_FAIL, ERR_AUTH_NO_TOKEN, ERR_USER_NOT_FOUND } = config.errors;

const protect = async (req, res, next) => {
    try {
        if (!req.headers.authorization) {
            res.status(401);
            throw new Error(ERR_AUTH_NO_TOKEN);
        }

        const user = await validateUserFromHeader(req.headers.authorization, true);

        if (!user) {
            // Should verify token logic throws, but double check
            res.status(401);
            throw new Error(ERR_USER_NOT_FOUND);
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401);
        // Error message might be generic "Not authorized" from utils, or specific
        next(new Error(error.message || ERR_AUTH_FAIL));
    }
};

module.exports = { protect };

