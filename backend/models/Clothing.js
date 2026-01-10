const mongoose = require('mongoose');

const clothingSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: false, // Optional for global catalog items
            index: true
        },
        name: {
            type: String,
            required: [true, 'Please add a clothing name'],
            trim: true,
            maxlength: [100, 'Name cannot be more than 100 characters']
        },
        category: {
            type: String,
            required: [true, 'Please select a category'],
            enum: ['tops', 'bottoms', 'dresses', 'shoes', 'accessories', 'imported'],
            index: true
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        },
        image: {
            type: String,
            required: [true, 'Please add an image URL']
        },
        transparentImageUrl: {
            type: String
        },
        originalImageUrl: {
            type: String
        },
        publicId: {
            type: String
        },
        imageHash: {
            type: String,
            index: true
        },
        brand: {
            type: String,
            trim: true
        },
        tags: {
            type: [String],
            index: true
        },
        meta: {
            fabric: String,
            fit: String,
            season: String
        }
    },
    {
        timestamps: true,
    }
);

// Compound index for efficient filtering by category + user
clothingSchema.index({ user: 1, category: 1 });
// Text index for search
clothingSchema.index({ name: 'text', brand: 'text', tags: 'text' });

const Clothing = mongoose.model('Clothing', clothingSchema);

module.exports = Clothing;
