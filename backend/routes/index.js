const express = require('express');
const router = express.Router();

// Example route
// CSRF Token Endpoint
router.get('/csrf-token', (req, res) => {
    // The middleware has already set the cookie if it wasn't there.
    // We just return success.
    res.json({ message: 'CSRF Token set' });
});

router.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Try-On API' });
});

module.exports = router;
