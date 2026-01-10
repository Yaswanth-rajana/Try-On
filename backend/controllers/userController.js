const User = require('../models/User');

// @desc    Get user favorites
// @route   GET /api/users/favorites
// @access  Private
const getFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json(user.favorites);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Toggle favorite (add/remove)
// @route   POST /api/users/favorites
// @access  Private
const toggleFavorite = async (req, res) => {
    const { clothingId } = req.body;

    try {
        if (!clothingId) {
            return res.status(400).json({ message: 'Clothing ID is required' });
        }

        if (!req.user || !req.user._id) {
            console.error('[UserController] No user found in request');
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const idToToggle = String(clothingId);

        // Ensure favorites is initialized
        let updateQuery;
        if (user.favorites.includes(idToToggle)) {
            // Remove
            updateQuery = { $pull: { favorites: idToToggle } };
        } else {
            // Add
            updateQuery = { $addToSet: { favorites: idToToggle } };
        }

        const updatedUser = await User.findByIdAndUpdate(req.user._id, updateQuery, { new: true });

        res.status(200).json(updatedUser.favorites);
    } catch (error) {
        console.error("Error toggling favorite:", error);
        res.status(500).json({ message: 'Server Error', error: error.message, stack: error.stack });
    }
};

// @desc    Get user history
// @route   GET /api/users/history
// @access  Private
const getHistory = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json(user.history);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add to history
// @route   POST /api/users/history
// @access  Private
const addToHistory = async (req, res) => {
    const { image, clothingId } = req.body;

    try {
        const user = await User.findById(req.user._id);

        user.history.unshift({ image, clothingId }); // Add to beginning

        // Limit history to last 20 items to save space
        if (user.history.length > 20) {
            user.history = user.history.slice(0, 20);
        }

        await user.save();

        res.status(200).json(user.history);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getFavorites,
    toggleFavorite,
    getHistory,
    addToHistory
};
