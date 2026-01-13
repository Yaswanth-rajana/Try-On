const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

const logger = require('../utils/logger');
const { check } = require('express-validator');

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
    toggleFavorite,
    getHistory,
    addToHistory,
    getWardrobe,
    addToWardrobe,
    removeFromWardrobe
} = require('../controllers/userController');

router.route('/favorites').get(protect, getFavorites).post(protect, [
    check('clothingId', 'Clothing ID is required').not().isEmpty()
], toggleFavorite);
// router.route('/favorites/:id').delete(protect, removeFavorite); // Deprecated
router.route('/history').get(protect, getHistory).post(protect, [
    check('image', 'Image URL is required').not().isEmpty(),
    check('clothingId', 'Clothing ID is required').not().isEmpty()
], addToHistory);
router.route('/wardrobe').get(protect, getWardrobe).post(protect, [
    check('image', 'Image URL is required').not().isEmpty()
], addToWardrobe);
router.route('/wardrobe/:itemId').delete(protect, removeFromWardrobe);

module.exports = router;
