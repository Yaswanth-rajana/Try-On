const mongoose = require('mongoose');

const TryOnJobSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
        default: 'PENDING'
    },
    personImage: {
        type: String, // Path to local file or URL
        required: true
    },
    garmentImage: {
        type: String, // Path to local file or URL
        required: true
    },
    resultImage: {
        type: String, // Path to generated result (or Base64 only if small enough? No, better file path)
        default: null
    },
    error: {
        type: String,
        default: null
    },
    clientIp: {
        type: String, // To track concurrency per user
        required: false
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    modelVersion: {
        type: String,
        default: 'v1'
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
    executionTimeMs: { type: Number },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 86400 // Auto-delete after 24 hours (TTL)
    }
}, { timestamps: true });

// Removed manual pre-save hook as timestamps: true handles it

module.exports = mongoose.model('TryOnJob', TryOnJobSchema);
