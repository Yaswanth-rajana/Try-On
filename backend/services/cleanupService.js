const fs = require('fs/promises');
const path = require('path');
const logger = require('../utils/logger');
const config = require('../config/index');

// Resolve absolute path
const REF_DIR = config.cleanup.uploadTempDir;


/**
 * Cleanup function to delete old temporary files
 */
const runCleanup = async () => {
    logger.info('Starting disk cleanup for temporary uploads...');

    try {
        await fs.access(REF_DIR);
    } catch {
        logger.warn(`Cleanup skipped: Directory ${REF_DIR} does not exist.`);
        return;
    }

    try {
        const files = await fs.readdir(REF_DIR);
        const now = Date.now();
        let deletedCount = 0;
        let errorsCount = 0;

        // Process files in parallel
        await Promise.all(files.map(async (file) => {
            const filePath = path.join(REF_DIR, file);
            try {
                const stats = await fs.stat(filePath);
                const age = now - stats.mtimeMs;

                if (age > config.cleanup.maxAgeMs) {
                    await fs.unlink(filePath);
                    deletedCount++;
                    // logger.debug(`Deleted old file: ${file}`);
                }
            } catch (err) {
                logger.error(`Failed to process file ${file}: ${err.message}`);
                errorsCount++;
            }
        }));

        logger.info(`Cleanup complete. Deleted: ${deletedCount}, Errors: ${errorsCount}`);

    } catch (err) {
        logger.error(`Cleanup failed: ${err.message}`);
    }
};

/**
 * Start the cleanup cron
 */
const startCleanupSchedule = () => {
    // Run once on startup
    runCleanup();

    // Schedule interval
    setInterval(runCleanup, config.cleanup.intervalMs);
    logger.info(`Disk cleanup scheduled. Interval: ${config.cleanup.intervalMs / 1000 / 60} minutes. Max Age: ${config.cleanup.maxAgeMs / 1000 / 60 / 60} hours.`);
};

module.exports = { startCleanupSchedule, runCleanup };

