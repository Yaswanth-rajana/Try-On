const { protect } = require('../../middleware/authMiddleware');
const { validateUserFromHeader } = require('../../utils/authUtils');
const config = require('../../config/index');
const { ERR_AUTH_NO_TOKEN } = config.errors;

jest.mock('../../utils/authUtils');

describe('Auth Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            headers: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
        jest.clearAllMocks();
    });

    test('should call next if user is validated', async () => {
        mockReq.headers.authorization = 'Bearer validtoken';
        const mockUser = { id: 'user1', name: 'Test' };
        validateUserFromHeader.mockResolvedValue(mockUser);

        await protect(mockReq, mockRes, mockNext);

        expect(validateUserFromHeader).toHaveBeenCalledWith('Bearer validtoken', true);
        expect(mockReq.user).toEqual(mockUser);
        expect(mockNext).toHaveBeenCalledWith(); // No error
    });

    test('should fail if no authorization header', async () => {
        await protect(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
        expect(mockNext.mock.calls[0][0].message).toBe(ERR_AUTH_NO_TOKEN);
    });

    test('should fail if validation throws error', async () => {
        mockReq.headers.authorization = 'Bearer invalid';
        validateUserFromHeader.mockRejectedValue(new Error('Invalid token'));

        await protect(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
        expect(mockNext.mock.calls[0][0].message).toBe('Invalid token');
    });

    test('should fail if validation returns null (not found)', async () => {
        // Technically validateUserFromHeader(..., true) throws, but if it returned null
        mockReq.headers.authorization = 'Bearer validtoken';
        validateUserFromHeader.mockResolvedValue(null);

        await protect(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
});
