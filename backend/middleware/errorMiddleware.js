const errorHandler = (err, req, res, _next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    res.status(statusCode);

    // Don't leak implementation details in production for server errors
    const message = (process.env.NODE_ENV === 'production' && statusCode === 500)
        ? 'Internal Server Error'
        : err.message;

    res.json({
        message: message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { errorHandler };
