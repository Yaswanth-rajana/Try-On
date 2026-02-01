const fs = require('fs');
const { processVtonJob } = require('../../services/vtonJobService');
const TryOnJob = require('../../models/TryOnJob');
const { generateTryOn } = require('../../services/vtonService');
const { preprocessImage, checkBlur } = require('../../services/imageProcessingService');

// Mock dependencies
jest.mock('fs');
jest.mock('../../models/TryOnJob');
jest.mock('../../services/vtonService');
jest.mock('../../services/imageProcessingService');
jest.mock('../../utils/logger', () => ({
    info: jest.fn(),
    error: jest.fn()
}));

const mockJobId = 'job123';
const mockPersonPath = '/tmp/person.jpg';
const mockGarmentPath = '/tmp/garment.jpg';
const mockModelVersion = 'v1';

describe('vtonJobService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Mock fs default behaviors
        fs.existsSync.mockReturnValue(true);
        fs.writeFileSync.mockImplementation(() => { });
        fs.mkdirSync.mockImplementation(() => { });

        // Mock DB update
        TryOnJob.findByIdAndUpdate.mockResolvedValue({});
    });

    test('should process job successfully', async () => {
        // Setup successful mocks
        checkBlur.mockResolvedValue({ isBlurry: false, score: 100 });
        preprocessImage.mockResolvedValue(Buffer.from('mock-buffer'));
        generateTryOn.mockResolvedValue('data:image/png;base64,mockbase64image');

        await processVtonJob(mockJobId, mockPersonPath, mockGarmentPath, mockModelVersion);

        // Verify status updates
        expect(TryOnJob.findByIdAndUpdate).toHaveBeenCalledWith(
            mockJobId,
            expect.objectContaining({ status: 'PROCESSING' })
        );

        expect(TryOnJob.findByIdAndUpdate).toHaveBeenCalledWith(
            mockJobId,
            expect.objectContaining({
                status: 'COMPLETED',
                resultImage: expect.stringContaining('result-job123.png')
            })
        );

        // Verify steps
        expect(checkBlur).toHaveBeenCalledWith(mockPersonPath);
        expect(preprocessImage).toHaveBeenCalledTimes(2);
        expect(generateTryOn).toHaveBeenCalled();
        expect(fs.writeFileSync).toHaveBeenCalledTimes(3); // 2 processed images + 1 result
    });

    test('should fail if image is blurry', async () => {
        checkBlur.mockResolvedValue({ isBlurry: true, score: 10 });

        await processVtonJob(mockJobId, mockPersonPath, mockGarmentPath, mockModelVersion);

        expect(TryOnJob.findByIdAndUpdate).toHaveBeenCalledWith(
            mockJobId,
            expect.objectContaining({
                status: 'FAILED',
                error: expect.stringContaining('too blurry')
            })
        );
        expect(generateTryOn).not.toHaveBeenCalled();
    });

    test('should handle inference failure', async () => {
        checkBlur.mockResolvedValue({ isBlurry: false, score: 100 });
        preprocessImage.mockResolvedValue(Buffer.from('mock-buffer'));
        generateTryOn.mockRejectedValue(new Error('AI Service Down'));

        await processVtonJob(mockJobId, mockPersonPath, mockGarmentPath, mockModelVersion);

        expect(TryOnJob.findByIdAndUpdate).toHaveBeenCalledWith(
            mockJobId,
            expect.objectContaining({
                status: 'FAILED',
                error: 'AI Service Down'
            })
        );
    });
});
