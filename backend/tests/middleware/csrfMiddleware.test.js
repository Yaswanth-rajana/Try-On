const csrfProtection = require('../../middleware/csrfMiddleware');

describe('CSRF Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            method: 'GET',
            originalUrl: '/api/test',
            cookies: {},
            headers: {}
        };
        mockRes = {
            cookie: jest.fn(),
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
    });

    describe('Token Generation', () => {
        test('should generate CSRF token on first request', () => {
            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.cookie).toHaveBeenCalledWith(
                'XSRF-TOKEN',
                expect.any(String),
                expect.objectContaining({
                    httpOnly: false,
                    path: '/'
                })
            );
            expect(mockNext).toHaveBeenCalled();
        });

        test('should not regenerate token if already exists', () => {
            mockReq.cookies['XSRF-TOKEN'] = 'existing-token';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.cookie).not.toHaveBeenCalled();
            expect(mockNext).toHaveBeenCalled();
        });
    });

    describe('Safe Methods (GET, HEAD, OPTIONS)', () => {
        test('should allow GET requests without token validation', () => {
            mockReq.method = 'GET';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        test('should allow HEAD requests without token validation', () => {
            mockReq.method = 'HEAD';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        test('should allow OPTIONS requests without token validation', () => {
            mockReq.method = 'OPTIONS';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });
    });

    describe('Unsafe Methods (POST, PUT, DELETE)', () => {
        test('should reject POST request without CSRF header', () => {
            mockReq.method = 'POST';
            mockReq.cookies['XSRF-TOKEN'] = 'test-token';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid CSRF Token' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        test('should reject POST request with mismatched CSRF token', () => {
            mockReq.method = 'POST';
            mockReq.cookies['XSRF-TOKEN'] = 'cookie-token';
            mockReq.headers['x-xsrf-token'] = 'different-token';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid CSRF Token' });
            expect(mockNext).not.toHaveBeenCalled();
        });

        test('should allow POST request with matching CSRF token', () => {
            const token = 'valid-token';
            mockReq.method = 'POST';
            mockReq.cookies['XSRF-TOKEN'] = token;
            mockReq.headers['x-xsrf-token'] = token;

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalledWith(403);
        });

        test('should allow PUT request with matching CSRF token', () => {
            const token = 'valid-token';
            mockReq.method = 'PUT';
            mockReq.cookies['XSRF-TOKEN'] = token;
            mockReq.headers['x-xsrf-token'] = token;

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalledWith(403);
        });

        test('should allow DELETE request with matching CSRF token', () => {
            const token = 'valid-token';
            mockReq.method = 'DELETE';
            mockReq.cookies['XSRF-TOKEN'] = token;
            mockReq.headers['x-xsrf-token'] = token;

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalledWith(403);
        });
    });

    describe('Cookie Configuration', () => {
        test('should set secure flag in production', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'production';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.cookie).toHaveBeenCalledWith(
                'XSRF-TOKEN',
                expect.any(String),
                expect.objectContaining({
                    secure: true,
                    sameSite: 'strict'
                })
            );

            process.env.NODE_ENV = originalEnv;
        });

        test('should not set secure flag in development', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'development';

            csrfProtection(mockReq, mockRes, mockNext);

            expect(mockRes.cookie).toHaveBeenCalledWith(
                'XSRF-TOKEN',
                expect.any(String),
                expect.objectContaining({
                    secure: false,
                    sameSite: 'lax'
                })
            );

            process.env.NODE_ENV = originalEnv;
        });
    });
});
