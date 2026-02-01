const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const vtonController = require('../controllers/vtonController');
const vtonLimiter = require('../middleware/vtonLimiter');
const { protectOptional } = require('../middleware/authOptional');

// Configure Multer for temporary storage
const uploadDir = path.join(__dirname, '../uploads/temp');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

/**
 * @swagger
 * tags:
 *   name: VTON
 *   description: Virtual Try-On Job Management
 */

/**
 * @swagger
 * /api/v1/vton/generate:
 *   post:
 *     summary: Start a Virtual Try-On Job
 *     tags: [VTON]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               person_image:
 *                 type: string
 *                 format: binary
 *                 description: Image of the person
 *               garment_image:
 *                 type: string
 *                 format: binary
 *                 description: Image of the garment
 *     responses:
 *       202:
 *         description: Job started successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VtonJobResponse'
 *       400:
 *         description: Bad Request / Missing files
 *       403:
 *         description: Quota exceeded
 *       429:
 *         description: Too many concurrent jobs
 */
router.post('/generate', vtonLimiter, protectOptional, upload.fields([
    { name: 'person_image', maxCount: 1 },
    { name: 'garment_image', maxCount: 1 }
]), vtonController.startTryOnJob);

/**
 * @swagger
 * /api/v1/vton/status/{jobId}:
 *   get:
 *     summary: Check status of a VTON job
 *     tags: [VTON]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: The Job ID returned from /generate
 *     responses:
 *       200:
 *         description: Job Status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TryOnJob'
 *       404:
 *         description: Job not found
 *       403:
 *         description: Access denied
 */
router.get('/status/:jobId', protectOptional, vtonController.getJobStatus);

/**
 * @swagger
 * /api/v1/vton/stats:
 *   get:
 *     summary: Get VTON System Stats
 *     tags: [VTON]
 *     responses:
 *       200:
 *         description: Statistics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VtonStatsResponse'
 */
router.get('/stats', vtonController.getJobStats);

module.exports = router;

