const Clothing = require('../models/Clothing');

// @desc    Get all clothing items
// @route   GET /api/clothing
// @access  Public
exports.getClothingItems = async (req, res, next) => {
    try {
        const clothingItems = await Clothing.find({});
        res.json(clothingItems);
    } catch (error) {
        next(error);
    }
};
