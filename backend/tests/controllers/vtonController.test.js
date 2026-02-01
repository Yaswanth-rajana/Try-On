const request = require('supertest');
const express = require('express');
const TryOnJob = require('../../models/TryOnJob');
const { startTryOnJob, getJobStatus, getJobStats } = require('../../controllers/vtonController');

// Mock dependencies
jest.mock('../../models/TryOnJob');
jest.mock('../../services/vtonJobService');
jest.mock('../../utils/logger');

const app = express();
app.use(express.json());

// Mock routes
app.post('/vton/generate', startTryOnJob);
app.get('/vton/status/:jobId', getJobStatus);
app.get('/vton/stats', getJobStats);

describe('VTON Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /vton/generate', () => {
        test('should reject request without images', async () => {
            const response = await request(app)
                .post('/vton/generate')
                .send({});

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('required');
        });

        test('should reject request when daily limit reached', async () => {
            const mockReq = {
                files: {
                    'person_image': [{ path: '/tmp/person.jpg' }],
                    'garment_image': [{ path: '/tmp/garment.jpg' }]
                },
                user: { _id: 'user123' },
                ip: '127.0.0.1'
            };

            TryOnJob.countDocuments.mockResolvedValue(10); // At limit

            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await startTryOnJob(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: expect.stringContaining('Daily try-on limit reached')
                })
            );
        });

        test('should reject when user has active job', async () => {
            const mockReq = {
                files: {
                    'person_image': [{ path: '/tmp/person.jpg' }],
                    'garment_image': [{ path: '/tmp/garment.jpg' }]
                },
                user: { _id: 'user123' },
                ip: '127.0.0.1'
            };

            TryOnJob.countDocuments
                .mockResolvedValueOnce(5) // Daily count
                .mockResolvedValueOnce(1); // Active jobs

            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await startTryOnJob(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(429);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: expect.stringContaining('already have a generation in progress')
                })
            );
        });
    });

    describe('GET /vton/status/:jobId', () => {
        test('should return 404 for non-existent job', async () => {
            TryOnJob.findById.mockResolvedValue(null);

            const mockReq = {
                params: { jobId: 'nonexistent' }
            };
            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await getJobStatus(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: 'Job not found'
                })
            );
        });

        test('should return job status for valid job', async () => {
            const mockJob = {
                _id: 'job123',
                status: 'COMPLETED',
                resultImage: '/uploads/result.png',
                error: null,
                executionTimeMs: 5000
            };

            TryOnJob.findById.mockResolvedValue(mockJob);

            const mockReq = {
                params: { jobId: 'job123' },
                user: null
            };
            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await getJobStatus(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    jobId: 'job123',
                    status: 'COMPLETED',
                    resultImage: '/uploads/result.png'
                })
            );
        });

        test('should deny access to other users jobs', async () => {
            const mockJob = {
                _id: 'job123',
                user: 'user456',
                status: 'COMPLETED'
            };

            TryOnJob.findById.mockResolvedValue(mockJob);

            const mockReq = {
                params: { jobId: 'job123' },
                user: { _id: 'user789' }
            };
            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await getJobStatus(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: expect.stringContaining('Access denied')
                })
            );
        });
    });

    describe('GET /vton/stats', () => {
        test('should return job statistics', async () => {
            TryOnJob.countDocuments
                .mockResolvedValueOnce(100) // total
                .mockResolvedValueOnce(10)  // failed
                .mockResolvedValueOnce(80); // completed

            TryOnJob.aggregate.mockResolvedValue([
                { avgDuration: 5000 }
            ]);

            const mockReq = {};
            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await getJobStats(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    totalJobs: 100,
                    failedJobs: 10,
                    completedJobs: 80,
                    avgExecutionTimeMs: 5000,
                    failureRate: '10.00%'
                })
            );
        });

        test('should handle zero jobs gracefully', async () => {
            TryOnJob.countDocuments.mockResolvedValue(0);
            TryOnJob.aggregate.mockResolvedValue([]);

            const mockReq = {};
            const mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await getJobStats(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    totalJobs: 0,
                    avgExecutionTimeMs: 0,
                    failureRate: '0%'
                })
            );
        });
    });
});
