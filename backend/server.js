const express = require('express');
const logger = require('./utils/logger');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');
const csrfProtection = require('./middleware/csrfMiddleware');

dotenv.config({ quiet: true });

// Verify essential environment variables
const requiredEnv = ['JWT_SECRET', 'MONGO_URI', 'PORT', 'GOOGLE_CLIENT_ID'];
const missingEnv = requiredEnv.filter(env => !process.env[env]);

if (missingEnv.length > 0) {
    console.error(`FATAL ERROR: Missing environment variables: ${missingEnv.join(', ')}`);
    process.exit(1);
}

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS - Must be first
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-XSRF-TOKEN']
}));

// Security Middleware
// Security Middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // Allow images to be loaded by other origins
}));
app.use(hpp()); // Prevent HTTP Parameter Pollution

// Logger Middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`, { ip: req.ip });
    next();
});

// Rate Limiting
// Rate Limiting (Relaxed for Dev/Testing)
const limiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 500 // limit each IP to 500 requests per windowMs
});
app.use(limiter);

const path = require('path');

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(csrfProtection);

// Serve Static Files (Uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const apiRoutes = require('./routes');
const clothingRoutes = require('./routes/clothing');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const vtonRoutes = require('./routes/vtonRoutes');
const { startCleanupSchedule } = require('./services/cleanupService');

app.use('/api/v1', apiRoutes); // General V1 routes
app.use('/api/v1/clothing', clothingRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/vton', vtonRoutes);
app.use('/api/v1', require('./routes/imageRoutes')); // Register fetch-image route

// Start Maintenance Services
startCleanupSchedule();

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', server: 'try-on-backend', uptime: process.uptime() });
});

// Error Handling Middleware
app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
});
