const { errorHandler } = require('../../middleware/errorMiddleware');

describe('Error Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {};
        mockRes = {
            statusCode: 200,
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
    });

    describe('Error Response Format', () => {
        test('should return error with message', () => {
            const error = new Error('Test error');

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Test error',
                stack: expect.any(String)
            });
        });

        test('should use 500 status code if not set', () => {
            const error = new Error('Server error');
            mockRes.statusCode = 200;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(500);
        });

        test('should preserve existing status code', () => {
            const error = new Error('Not found');
            mockRes.statusCode = 404;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalled();
        });

    });

    describe('Production vs Development Mode', () => {
        test('should include stack trace in development', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'development';

            const error = new Error('Dev error');

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Dev error',
                stack: expect.any(String)
            });

            process.env.NODE_ENV = originalEnv;
        });

        test('should mask 500 errors in production', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'production';

            const error = new Error('Sensitive internal error');
            mockRes.statusCode = 500;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Internal Server Error',
                stack: null
            });

            process.env.NODE_ENV = originalEnv;
        });

        test('should not mask non-500 errors in production', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'production';

            const error = new Error('Not found');
            mockRes.statusCode = 404;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Not found',
                stack: null
            });

            process.env.NODE_ENV = originalEnv;
        });

    });

    describe('Status Code Handling', () => {
        test('should handle 400 Bad Request', () => {
            const error = new Error('Bad request');
            mockRes.statusCode = 400;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ message: 'Bad request' })
            );
        });

        test('should handle 401 Unauthorized', () => {
            const error = new Error('Unauthorized');
            mockRes.statusCode = 401;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ message: 'Unauthorized' })
            );
        });

        test('should handle 403 Forbidden', () => {
            const error = new Error('Forbidden');
            mockRes.statusCode = 403;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ message: 'Forbidden' })
            );
        });

        test('should handle 404 Not Found', () => {
            const error = new Error('Not found');
            mockRes.statusCode = 404;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ message: 'Not found' })
            );
        });
    });

    describe('Edge Cases', () => {
        test('should handle error without message', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'development';

            const error = new Error();
            mockRes.statusCode = 500;

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: '',
                    stack: expect.any(String)
                })
            );

            process.env.NODE_ENV = originalEnv;
        });


        test('should handle non-Error objects', () => {
            const error = { message: 'Custom error' };

            errorHandler(error, mockReq, mockRes, mockNext);

            expect(mockRes.json).toHaveBeenCalled();
        });
    });
});
