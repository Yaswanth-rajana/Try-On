const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: false, // Changed from true to false for Google Auth users
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true, // Allows null/undefined values to not conflict
        },
        twoFactorSecret: {
            type: String, // Stores the secret key for 2FA
        },
        twoFactorEnabled: {
            type: Boolean,
            default: false, // Default to disabled
        },
        avatar: String,
        resetPasswordToken: String,
        resetPasswordExpire: Date,
        favorites: [String], // Array of strings (Clothing IDs)
        history: [{
            image: String, // Base64 or URL
            clothingId: String,
            timestamp: {
                type: Date,
                default: Date.now
            }
        }],
        wardrobe: [{
            image: String, // Helper field: "The main display image URL" (Usually transparent)
            transparentImageUrl: String,
            originalImageUrl: String,
            publicId: String, // Cloudinary Public ID for robust handling
            imageHash: String, // MD5 Hash of the original image for duplicate detection
            removalMethod: { type: String, default: 'cloudinary_ai' },
            processedAt: Date,
            imageType: { type: String, default: 'dress' },
            originalUrl: String, // The external source URL (e.g. from shop/brand site)
            name: { type: String, default: 'Imported Item' },
            category: { type: String, default: 'imported' },
            timestamp: {
                type: Date,
                default: Date.now
            }
        }]
    },
    {
        timestamps: true,
    }
);

// Indexes for Performance
// email and googleId are already indexed via unique: true
userSchema.index({ 'wardrobe.timestamp': -1 }); // Sort wardrobe by newest
userSchema.index({ 'history.timestamp': -1 });  // Sort history by newest



// Method to verify password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Middleware to hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Generate and hash password reset token
userSchema.methods.getResetPasswordToken = function () {
    // Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field
    this.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // Set expire (10 minutes)
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    return resetToken;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
