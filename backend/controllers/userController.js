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

// @desc    Add to favorites
// @route   POST /api/users/favorites
// @access  Private
const addFavorite = async (req, res) => {
    const { clothingId } = req.body;

    try {
        const user = await User.findById(req.user._id);

        if (user.favorites.includes(clothingId)) {
            return res.status(400).json({ message: 'Item already in favorites' });
        }

        user.favorites.push(clothingId);
        await user.save();

        res.status(200).json(user.favorites);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Remove from favorites
// @route   DELETE /api/users/favorites/:id
// @access  Private
const removeFavorite = async (req, res) => {
    const clothingId = req.params.id;

    try {
        const user = await User.findById(req.user._id);

        user.favorites = user.favorites.filter(id => id !== clothingId);
        await user.save();

        res.status(200).json(user.favorites);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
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
    addFavorite,
    removeFavorite,
    getHistory,
    addToHistory
};
