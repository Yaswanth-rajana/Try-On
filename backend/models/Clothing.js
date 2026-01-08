const mongoose = require('mongoose');

const clothingSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            enum: ['tops', 'bottoms', 'dresses', 'shoes', 'accessories'],
        },
        image: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Clothing = mongoose.model('Clothing', clothingSchema);

module.exports = Clothing;
