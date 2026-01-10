const express = require('express');
const router = express.Router();
const { fetchImage } = require('../controllers/imageController');
// Basic input validation middleware (optional but good)
// Using a inline validation for simplicity as we already validated in controller extensively
// But checking existence here is fast.

router.post(
    '/fetch-image',
    fetchImage
);

module.exports = router;
