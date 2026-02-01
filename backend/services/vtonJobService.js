const fs = require('fs');
const path = require('path');
const TryOnJob = require('../models/TryOnJob');
const { generateTryOn } = require('../services/vtonService');
const { preprocessImage, checkBlur } = require('../services/imageProcessingService');
const logger = require('../utils/logger');
const { vtonJobCounter } = require('../utils/monitoring');

// Define upload directory relative to this file
// routes/vtonRoutes.js was in backend/routes, using '../uploads/temp' -> backend/uploads/temp
// this file is in backend/services, using '../uploads/temp' -> backend/uploads/temp
// So the relative path remains the same.
const uploadDir = path.join(__dirname, '../uploads/temp');

// Ensure upload directory exists (in case service is used in isolation)
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Process a VTON job asynchronously.
 * Handles validation, preprocessing, inference (generation), and saving the result.
 * 
 * @param {string} jobId - The ID of the job to process
 * @param {string} personPath - Path to the person image
 * @param {string} garmentPath - Path to the garment image
 * @param {string} modelVersion - The version of the model to use
 */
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

        // Track metrics
        vtonJobCounter.labels('completed', modelVersion).inc();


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

        // Track metrics
        vtonJobCounter.labels('failed', modelVersion).inc();

    }
};

module.exports = {
    processVtonJob
};
