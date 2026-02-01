const TryOnJob = require('../models/TryOnJob');
const { processVtonJob } = require('../services/vtonJobService');
const logger = require('../utils/logger');
const config = require('../config/index');

// --- CONTROLLER HANDLERS ---

/**
 * Start a new VTON job
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const startTryOnJob = async (req, res) => {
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

            if (dailyCount >= config.limits.dailyTryOn) {
                return res.status(403).json({
                    success: false,
                    message: `Daily try-on limit reached (${dailyCount}/${config.limits.dailyTryOn}). Please try again tomorrow.`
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
            remainingQuota: userId ? (config.limits.dailyTryOn - (await TryOnJob.countDocuments({ user: userId, createdAt: { $gte: new Date().setHours(0, 0, 0, 0) } }))) : null
        });

    } catch (error) {
        logger.error('Error starting VTON job:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start try-on job',
            error: error.message
        });
    }
};

/**
 * Get the status of a specific VTON job
 * @param {Object} req 
 * @param {Object} res 
 */
const getJobStatus = async (req, res) => {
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
};

/**
 * Get global stats for VTON jobs (Internal/Admin)
 * @param {Object} req 
 * @param {Object} res 
 */
const getJobStats = async (req, res) => {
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
};

module.exports = {
    startTryOnJob,
    getJobStatus,
    getJobStats
};
