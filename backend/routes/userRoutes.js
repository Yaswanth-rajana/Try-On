const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const logger = require('../utils/logger');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, (req, res) => {
    logger.info(`User accessed profile: ${req.user.email}`);
    res.json({
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
    });
});

const {
    getFavorites,
    addFavorite,
    removeFavorite,
    getHistory,
    addToHistory
} = require('../controllers/userController');

router.route('/favorites').get(protect, getFavorites).post(protect, addFavorite);
router.route('/favorites/:id').delete(protect, removeFavorite);
router.route('/history').get(protect, getHistory).post(protect, addToHistory);

module.exports = router;
