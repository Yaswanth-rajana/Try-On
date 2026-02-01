const fs = require('fs/promises');
const { startCleanupSchedule } = require('../../services/cleanupService');
const config = require('../../config/index');
const { maxAgeMs: CLEANUP_MAX_AGE_MS } = config.cleanup;

// Mock fs/promises
jest.mock('fs/promises');
jest.mock('../../utils/logger', () => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
}));

// Mock setInterval to avoid hanging tests
jest.useFakeTimers();
jest.spyOn(global, 'setInterval');

describe('cleanupService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should schedule cleanup', () => {
        startCleanupSchedule();
        expect(setInterval).toHaveBeenCalled();
    });

    test('should run cleanup logic successfully', async () => {
        const { runCleanup } = require('../../services/cleanupService');

        fs.access.mockResolvedValue(undefined); // Directory exists
        fs.readdir.mockResolvedValue([]); // Empty directory

        await runCleanup();

        expect(fs.access).toHaveBeenCalled();
        expect(fs.readdir).toHaveBeenCalled();
    });

    test('should skip if directory does not exist', async () => {
        const { runCleanup } = require('../../services/cleanupService');

        fs.access.mockRejectedValue(new Error('ENOENT')); // Dir missing

        await runCleanup();

        expect(fs.access).toHaveBeenCalled();
        expect(fs.readdir).not.toHaveBeenCalled();
    });

    test('should delete old files', async () => {
        const { runCleanup } = require('../../services/cleanupService');

        fs.access.mockResolvedValue(undefined);

        const oldFile = 'old.jpg';
        const newFile = 'new.jpg';

        fs.readdir.mockResolvedValue([oldFile, newFile]);

        // Mock stats
        const now = Date.now();
        fs.stat.mockImplementation(async (checkPath) => {
            if (checkPath.includes(oldFile)) {
                return { mtimeMs: now - (CLEANUP_MAX_AGE_MS + 1000) }; // Old
            }
            if (checkPath.includes(newFile)) {
                return { mtimeMs: now - 1000 }; // New
            }
            return { mtimeMs: now };
        });

        await runCleanup();

        expect(fs.unlink).toHaveBeenCalledWith(expect.stringContaining(oldFile));
        expect(fs.unlink).not.toHaveBeenCalledWith(expect.stringContaining(newFile));
    });

    test('should handle file errors gracefully', async () => {
        const { runCleanup } = require('../../services/cleanupService');

        fs.access.mockResolvedValue(undefined);
        fs.readdir.mockResolvedValue(['error.jpg']);
        fs.stat.mockRejectedValue(new Error('Permission denied'));

        await runCleanup();

        // Should not crash, just log error
        expect(fs.unlink).not.toHaveBeenCalled();
    });
});
