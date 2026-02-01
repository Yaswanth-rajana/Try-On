const dotenv = require('dotenv');
const Joi = require('joi');
const path = require('path');
const logger = require('../utils/logger');

// Load env vars
dotenv.config({ quiet: true });

// Define validation schema for environment variables
const envSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
    PORT: Joi.number().default(5000),
    FRONTEND_URL: Joi.string().uri().optional().default('http://localhost:3000'),

    // Database
    MONGO_URI: Joi.string().uri().required(),

    // Authentication
    JWT_SECRET: Joi.string().min(32).required().messages({
        'string.min': 'FATAL ERROR: JWT_SECRET must be at least 32 characters long.'
    }),
    GOOGLE_CLIENT_ID: Joi.string().required(),

    // External Services
    KAGGLE_API_URL: Joi.string().uri().optional(),
    CLOUDINARY_CLOUD_NAME: Joi.string().optional(),
    CLOUDINARY_API_KEY: Joi.string().optional(),
    CLOUDINARY_API_SECRET: Joi.string().optional(),

    // Application Limits (Can be overridden by env)
    DAILY_TRY_ON_LIMIT: Joi.number().default(10),
    RATE_LIMIT_WINDOW_MS: Joi.number().default(60000), // 1 min
    RATE_LIMIT_MAX: Joi.number().default(150),
    UPLOAD_MAX_SIZE_BYTES: Joi.number().default(10485760), // 10MB
    CLEANUP_INTERVAL_MS: Joi.number().default(3600000), // 1 hour
    CLEANUP_MAX_AGE_MS: Joi.number().default(86400000) // 24 hours

}).unknown(); // Allow other unknown variables

const { error, value: envResult } = envSchema.validate(process.env);

if (error) {
    logger.error(`FATAL ERROR: Env validation failed: ${error.message}`);
    process.exit(1);
}

const config = {
    env: envResult.NODE_ENV,
    port: envResult.PORT,
    frontendUrl: envResult.FRONTEND_URL,

    db: {
        uri: envResult.MONGO_URI
    },

    auth: {
        jwtSecret: envResult.JWT_SECRET,
        googleClientId: envResult.GOOGLE_CLIENT_ID
    },

    external: {
        kaggleUrl: envResult.KAGGLE_API_URL,
        cloudinary: {
            cloudName: envResult.CLOUDINARY_CLOUD_NAME,
            apiKey: envResult.CLOUDINARY_API_KEY,
            apiSecret: envResult.CLOUDINARY_API_SECRET
        }
    },

    limits: {
        dailyTryOn: envResult.DAILY_TRY_ON_LIMIT,
        rateLimitWindowMs: envResult.RATE_LIMIT_WINDOW_MS,
        rateLimitMax: envResult.RATE_LIMIT_MAX,
        uploadMaxSize: envResult.UPLOAD_MAX_SIZE_BYTES
    },

    cleanup: {
        intervalMs: envResult.CLEANUP_INTERVAL_MS,
        maxAgeMs: envResult.CLEANUP_MAX_AGE_MS,
        uploadTempDir: path.join(__dirname, '../uploads/temp')
    },

    paths: {
        uploadsDir: path.join(__dirname, '../uploads')
    },

    models: {
        vtonStable: 'v1',
        vtonExperimental: 'v2'
    },

    errors: {
        ERR_AUTH_FAIL: 'Not authorized',
        ERR_AUTH_NO_TOKEN: 'Not authorized, no token',
        ERR_USER_NOT_FOUND: 'Not authorized, user not found'
    }
};


module.exports = config;
