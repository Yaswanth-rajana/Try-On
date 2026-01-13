const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const TryOnJob = require('../models/TryOnJob');
const { generateTryOn } = require('../services/vtonService');
const logger = require('../utils/logger');
const vtonLimiter = require('../middleware/vtonLimiter');

// Configure Multer for temporary storage
const uploadDir = path.join(__dirname, '../uploads/temp');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// --- ASYNC JOB PROCESSOR ---
// This runs in the background
const processVtonJob = async (jobId, personPath, garmentPath, modelVersion) => {
    const startTime = Date.now();
    try {
        logger.info(`[Job ${jobId}] Starting background processing... [Model: ${modelVersion}]`, { event: 'JOB_START', jobId, modelVersion });

        // 1. Update Status -> PROCESSING
        await TryOnJob.findByIdAndUpdate(jobId, {
            status: 'PROCESSING',
            startedAt: new Date(startTime)
        });

        // --- PHASE 2: VALIDATION & PREPROCESSING ---
        const { preprocessImage, checkBlur } = require('../services/imageProcessingService');

        // Quality Check
        const personQuality = await checkBlur(personPath);
        if (personQuality.isBlurry) {
            throw new Error(`Person image is too blurry (Score: ${personQuality.score.toFixed(1)}). Please upload a sharper photo.`);
        }

        // Preprocess
        const personBuffer = await preprocessImage(personPath);
        const garmentBuffer = await preprocessImage(garmentPath);

        const processedPersonPath = personPath + '_processed.jpg';
        const processedGarmentPath = garmentPath + '_processed.jpg';
        fs.writeFileSync(processedPersonPath, personBuffer);
        fs.writeFileSync(processedGarmentPath, garmentBuffer);

        // --- PHASE 1 & 3: INFERENCE & POLISH ---
        // Call Inference Service (which now includes polishing)
        const generatedImageBase64 = await generateTryOn(processedPersonPath, processedGarmentPath, modelVersion);

        // --- SAVE RESULT ---
        const resultFilename = `result-${jobId}.png`;
        const resultPath = path.join(uploadDir, resultFilename);

        const base64Data = generatedImageBase64.replace(/^data:image\/png;base64,/, "");
        fs.writeFileSync(resultPath, base64Data, 'base64');

        // 2. Update Status -> COMPLETED
        const endTime = Date.now();
        const duration = endTime - startTime;

        await TryOnJob.findByIdAndUpdate(jobId, {
            status: 'COMPLETED',
            resultImage: `/uploads/temp/${resultFilename}`,
            completedAt: new Date(endTime),
            executionTimeMs: duration
        });

        logger.info(`[Job ${jobId}] Completed successfully.`, {
            event: 'JOB_SUCCESS',
            jobId,
            durationMs: duration,
            modelVersion
        });

    } catch (error) {
        const endTime = Date.now();
        const duration = endTime - startTime;

        logger.error(`[Job ${jobId}] Failed: ${error.message}`, {
            event: 'JOB_FAILURE',
            jobId,
            durationMs: duration,
            error: error.message,
            modelVersion
        });

        await TryOnJob.findByIdAndUpdate(jobId, {
            status: 'FAILED',
            error: error.message,
            completedAt: new Date(endTime),
            executionTimeMs: duration
        });
    }
};

/**
 * @route   POST /api/v1/vton/generate
 * @desc    Start Async Virtual Try-On Job
 * @access  Public
 */
const { protectOptional } = require('../middleware/authOptional');

// ...

/**
 * @route   POST /api/v1/vton/generate
 * @desc    Start Async Virtual Try-On Job
 * @access  Public / Authenticated
 */
router.post('/generate', vtonLimiter, protectOptional, upload.fields([
    { name: 'person_image', maxCount: 1 },
    { name: 'garment_image', maxCount: 1 }
]), async (req, res) => {
    try {
        if (!req.files || !req.files['person_image'] || !req.files['garment_image']) {
            return res.status(400).json({
                success: false,
                message: 'Both person_image and garment_image are required'
            });
        }

        // --- PHASE 7: QUOTA & AUTH CHECKS ---
        let userId = null;
        if (req.user) {
            userId = req.user._id;

            // Daily Quota Check (Hard Limit: 10)
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const dailyCount = await TryOnJob.countDocuments({
                user: userId,
                createdAt: { $gte: today }
            });

            if (dailyCount >= 10) {
                return res.status(403).json({
                    success: false,
                    message: 'Daily try-on limit reached (10/10). Please try again tomorrow.'
                });
            }
        }

        // --- PHASE 5: CONCURRENCY CHECKS ---
        // 1. Concurrency Check: Max 1 active job per IP or User
        const query = { status: { $in: ['PENDING', 'PROCESSING'] } };
        if (userId) {
            query.user = userId; // Check by User ID if logged in
        } else {
            query.clientIp = req.ip; // Check by IP if guest
        }

        const activeJobs = await TryOnJob.countDocuments(query);

        if (activeJobs >= 1) {
            return res.status(429).json({
                success: false,
                message: 'You already have a generation in progress. Please wait for it to finish.'
            });
        }

        const personImagePath = req.files['person_image'][0].path;
        const garmentImagePath = req.files['garment_image'][0].path;

        // --- PHASE 8: A/B TESTING ROUTER ---
        const STABLE_MODEL = process.env.VTON_STABLE_MODEL || 'v1';
        const EXPERIMENTAL_MODEL = process.env.VTON_EXPERIMENTAL_MODEL || 'v2';
        const EXPERIMENT_RATE = parseFloat(process.env.VTON_EXPERIMENT_RATE || '0.0'); // 0% to 100%

        let selectedModel = STABLE_MODEL;
        // Traffic Split (Only if rate > 0)
        if (EXPERIMENT_RATE > 0 && Math.random() < EXPERIMENT_RATE) {
            selectedModel = EXPERIMENTAL_MODEL;
        }

        // Force override via query param (Internal Debugging)
        // e.g. ?model=v2 (Admin only ideally, but keeping simple for now)
        if (req.query.force_model) {
            selectedModel = req.query.force_model;
        }

        // 2. Create Job Record
        const job = new TryOnJob({
            personImage: personImagePath,
            garmentImage: garmentImagePath,
            status: 'PENDING',
            clientIp: req.ip, // Track owner IP
            user: userId, // Track owner User (if any)
            modelVersion: selectedModel // Save version
        });
        await job.save();

        // 3. Trigger Background Processing (Fire & Forget)
        processVtonJob(job._id, personImagePath, garmentImagePath, selectedModel);

        // 4. Return Job ID Immediately
        res.status(202).json({
            success: true,
            message: 'Try-On job started',
            jobId: job._id,
            status: 'PENDING',
            remainingQuota: userId ? (10 - (await TryOnJob.countDocuments({ user: userId, createdAt: { $gte: new Date().setHours(0, 0, 0, 0) } }))) : null
        });

    } catch (error) {
        logger.error('Error starting VTON job:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start try-on job',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/v1/vton/status/:jobId
 * @desc    Check Job Status
 * @access  Public / Authenticated
 */
router.get('/status/:jobId', protectOptional, async (req, res) => {
    try {
        const job = await TryOnJob.findById(req.params.jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        // --- PHASE 7: ACCESS CONTROL ---
        // If job belongs to a user, ONLY that user can see it.
        if (job.user) {
            if (!req.user || job.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied: You do not own this job.'
                });
            }
        }

        res.status(200).json({
            success: true,
            jobId: job._id,
            status: job.status,
            resultImage: job.resultImage,
            error: job.error,
            executionTimeMs: job.executionTimeMs // Return duration if available
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * @route   GET /api/v1/vton/stats
 * @desc    Internal Stats Dashboard
 * @access  Internal
 */
router.get('/stats', async (req, res) => {
    try {
        const totalJobs = await TryOnJob.countDocuments({});
        const failedJobs = await TryOnJob.countDocuments({ status: 'FAILED' });
        const completedJobs = await TryOnJob.countDocuments({ status: 'COMPLETED' });

        // Avg Duration (only for completed jobs)
        // Using aggregation for better performance
        const stats = await TryOnJob.aggregate([
            { $match: { status: 'COMPLETED' } },
            { $group: { _id: null, avgDuration: { $avg: '$executionTimeMs' } } }
        ]);

        res.status(200).json({
            success: true,
            totalJobs,
            failedJobs,
            completedJobs,
            avgExecutionTimeMs: stats[0] ? Math.round(stats[0].avgDuration) : 0,
            failureRate: totalJobs > 0 ? ((failedJobs / totalJobs) * 100).toFixed(2) + '%' : '0%'
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
