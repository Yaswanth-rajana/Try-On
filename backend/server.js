const express = require('express');
const logger = require('./utils/logger');
const cors = require('cors');
require('dotenv').config();
const helmet = require('helmet');
const hpp = require('hpp');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');

const csrfProtection = require('./middleware/csrfMiddleware');
const swaggerUi = require('swagger-ui-express'); // Added
const swaggerSpecs = require('./config/swagger'); // Added

const config = require('./config/index');

// Connect to Database
connectDB();

const app = express();
const PORT = config.port;

// CORS - Must be first
app.use(cors({
    origin: config.frontendUrl,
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
app.use(compression());

const { register, httpRequestDurationMicroseconds } = require('./utils/monitoring');

// Logger Middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`, { ip: req.ip });

    // Metrics: Start timer
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        httpRequestDurationMicroseconds
            .labels(req.method, req.path, res.statusCode)
            .observe(duration);
    });

    next();
});

// Metrics Endpoint (expose for Prometheus scraping)
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});


// Rate Limiting
// Rate Limiting
// Rate Limiting
const limiter = rateLimit({
    windowMs: config.limits.rateLimitWindowMs,
    max: config.limits.rateLimitMax
});

app.use(limiter);

const path = require('path');

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(csrfProtection);

// Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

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
