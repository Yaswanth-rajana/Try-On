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
        expires: process.env.JOB_TTL_SECONDS || 86400 // Configurable TTL
    }

}, { timestamps: true });

// Timestamps handles createdAt/updatedAt
// Indexes for Performance
TryOnJobSchema.index({ user: 1, createdAt: -1 }); // For User Rate Limiting & History
TryOnJobSchema.index({ clientIp: 1, createdAt: -1 }); // For Guest Rate Limiting
TryOnJobSchema.index({ status: 1 }); // For Polling
TryOnJobSchema.index({ user: 1, status: 1 }); // For Concurrency Check (User)
TryOnJobSchema.index({ clientIp: 1, status: 1 }); // For Concurrency Check (Guest)


module.exports = mongoose.model('TryOnJob', TryOnJobSchema);
