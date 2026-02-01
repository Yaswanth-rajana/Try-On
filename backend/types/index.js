/**
 * @swagger
 * components:
 *   schemas:
 *     TryOnJob:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, COMPLETED, FAILED]
 *         resultImage:
 *           type: string
 *         error:
 *           type: string
 *         executionTimeMs:
 *           type: number
 *     VtonJobResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         jobId:
 *           type: string
 *         status:
 *           type: string
 *         remainingQuota:
 *           type: number
 *     VtonStatsResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         totalJobs:
 *           type: number
 *         completedJobs:
 *           type: number
 *         avgExecutionTimeMs:
 *           type: number
 */


module.exports = {};
