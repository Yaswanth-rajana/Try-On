const User = require('../models/User');
const cloudinary = require('cloudinary').v2;
const logger = require('../utils/logger');
const { validationResult } = require('express-validator'); // Ensure logger is available if used, though strict usage wasn't in original plan but good for validation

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
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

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
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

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

// @desc    Get user wardrobe (imported items)
// @route   GET /api/users/wardrobe
// @access  Private
const getWardrobe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json(user.wardrobe || []);
    } catch (error) {
        console.error("Error fetching wardrobe:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add to wardrobe
// @route   POST /api/users/wardrobe
// @access  Private
const addToWardrobe = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { image, originalUrl, name, category, publicId, imageHash } = req.body;

    // Basic validation
    if (!image) {
        return res.status(400).json({ message: 'Image URL is required' });
    }

    try {
        const user = await User.findById(req.user._id);

        // Safety check: Ensure wardrobe array exists
        if (!user.wardrobe) {
            user.wardrobe = [];
        }

        // Limit wardrobe size to prevent bloat
        if (user.wardrobe.length >= 50) {
            return res.status(400).json({ message: 'Wardrobe is full (max 50 items). Please remove some items to add more.' });
        }

        // Duplicate Detection
        if (imageHash) {
            const isDuplicate = user.wardrobe.some(item => item.imageHash === imageHash);
            if (isDuplicate) {
                // Return existing wardrobe or specific error? 
                // Let's return the wardrobe but maybe with a status/message (though res.json doesn't support that well without structure change)
                // Better: Just behave as if it succeeded (idempotent) or throw error. 
                // User requirement: "Prevent repeated processing". 
                logger.info(`Duplicate image upload prevented for user ${req.user._id}, hash: ${imageHash}`);
                return res.status(409).json({ message: 'This item is already in your wardrobe' });
            }
        }

        // Add to beginning of array
        // Logic to derive original Cloudinary URL if background removal was applied
        let transparentImageUrl = image;
        let originalCloudinaryUrl = originalUrl || image; // Prefer passed originalUrl
        let finalPublicId = publicId;
        let removalMethod = null;
        let processedAt = null;

        if (image && image.includes('cloudinary.com') && image.includes('/e_background_removal/')) {
            // Remove the transformation to get original if not provided
            if (!originalCloudinaryUrl || originalCloudinaryUrl === image) {
                originalCloudinaryUrl = image.replace('/e_background_removal/', '/');
            }
            removalMethod = 'cloudinary_ai';
            processedAt = new Date();
        }

        user.wardrobe.unshift({
            image, // Transparent URL for display
            transparentImageUrl, // Explicit field
            originalImageUrl: originalCloudinaryUrl, // Original without background removal
            publicId: finalPublicId,
            imageHash,
            removalMethod,
            processedAt,
            imageType: 'dress', // Default interpretation
            originalUrl, // External source URL (kept for history, though redundant with originalImageUrl often)
            name: name || 'Imported Item',
            category: category || 'imported'
        });

        await user.save();

        res.status(200).json(user.wardrobe);
    } catch (error) {
        console.error("Error adding to wardrobe:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Remove from wardrobe
// @route   DELETE /api/users/wardrobe/:itemId
// @access  Private
const removeFromWardrobe = async (req, res) => {
    const { itemId } = req.params;

    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Find item to get publicId
        const itemToRemove = user.wardrobe.find(item => item._id.toString() === itemId);

        console.log(`[Wardrobe] Attempting to remove item: ${itemId}`);

        if (itemToRemove) {
            console.log(`[Wardrobe] Found item. Public ID: ${itemToRemove.publicId}`);
            if (itemToRemove.publicId) {
                try {
                    // Delete from Cloudinary
                    const result = await cloudinary.uploader.destroy(itemToRemove.publicId);
                    console.log(`[Wardrobe] Cloudinary destroy result:`, result);
                } catch (cloudError) {
                    console.error(`[Wardrobe] Failed to delete Cloudinary image: ${itemToRemove.publicId}`, cloudError);
                }
            } else {
                console.log('[Wardrobe] No publicId found for this item, skipping Cloudinary deletion.');
            }
        } else {
            console.log('[Wardrobe] Item not found in user wardrobe array.');
        }

        // Filter out the item to remove
        user.wardrobe = user.wardrobe.filter(item => item._id.toString() !== itemId);

        await user.save();

        res.status(200).json(user.wardrobe);
    } catch (error) {
        console.error("Error removing from wardrobe:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getFavorites,
    toggleFavorite,
    getHistory,
    addToHistory,
    getWardrobe,
    addToWardrobe,
    removeFromWardrobe
};
