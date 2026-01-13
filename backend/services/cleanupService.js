const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const REF_DIR = path.join(__dirname, '../uploads/temp');
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 Hours
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 Hour

/**
 * Cleanup function to delete old temporary files
 */
const runCleanup = () => {
    logger.info('Starting disk cleanup for temporary uploads...');

    if (!fs.existsSync(REF_DIR)) {
        logger.warn(`Cleanup skipped: Directory ${REF_DIR} does not exist.`);
        return;
    }

    fs.readdir(REF_DIR, (err, files) => {
        if (err) {
            logger.error(`Cleanup failed: Unable to scan directory: ${err.message}`);
            return;
        }

        const now = Date.now();
        let deletedCount = 0;
        let errorsCount = 0;

        files.forEach(file => {
            const filePath = path.join(REF_DIR, file);

            fs.stat(filePath, (err, stats) => {
                if (err) {
                    logger.error(`Error checking file ${file}: ${err.message}`);
                    return;
                }

                const age = now - stats.mtimeMs;
                if (age > MAX_AGE_MS) {
                    fs.unlink(filePath, (err) => {
                        if (err) {
                            logger.error(`Failed to delete ${file}: ${err.message}`);
                            errorsCount++;
                        } else {
                            // Detailed debug log only if needed
                            // logger.debug(`Deleted old file: ${file}`);
                            deletedCount++;
                        }
                    });
                }
            });
        });

        // Note: fs calls are async, so this log might print before all unlinks validly complete.
        // For a simple background job, this is acceptable. Ideally we use FS promises.
        // But let's keep it simple and detached.
    });
};

/**
 * Start the cleanup cron
 */
const startCleanupSchedule = () => {
    // Run once on startup
    runCleanup();

    // Schedule interval
    setInterval(runCleanup, CLEANUP_INTERVAL_MS);
    logger.info(`Disk cleanup scheduled. Interval: ${CLEANUP_INTERVAL_MS / 1000 / 60} minutes. Max Age: ${MAX_AGE_MS / 1000 / 60 / 60} hours.`);
};

module.exports = { startCleanupSchedule };
