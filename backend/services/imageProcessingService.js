const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * Standardizes an input image for VTON inference.
 * - Converts to RGB (JPEG format)
 * - Resizes to target resolution (maintaining aspect ratio, padding if needed)
 * - Normalizes orientation
 * 
 * @param {string} inputPath - Path to the uploaded raw image
 * @param {object} options - Configuration options
 * @returns {Promise<Buffer>} - Processed image buffer
 */
async function preprocessImage(inputPath) {
    try {
        const TARGET_WIDTH = 768; // Standard VTON width
        const TARGET_HEIGHT = 1024; // Standard VTON height

        const image = sharp(inputPath);
        const metadata = await image.metadata();

        // 1. Basic Validation
        if (metadata.width < 256 || metadata.height < 256) {
            throw new Error("Image resolution too low. Minimum 256x256 required.");
        }

        // 2. Processing Pipeline
        const processedBuffer = await image
            .rotate() // Auto-rotate based on EXIF
            .toFormat('jpeg')
            .jpeg({ quality: 90 })
            .resize({
                width: TARGET_WIDTH,
                height: TARGET_HEIGHT,
                fit: 'contain', // Resize to fit within box
                background: { r: 255, g: 255, b: 255 } // Pad with white (or make transparent if png)
            })
            .toBuffer();

        return processedBuffer;

    } catch (error) {
        throw new Error(`Image preprocessing failed: ${error.message}`);
    }
}

/**
 * Checks if image is blurry using Laplacian variance (approximation).
 * Sharp doesn't have direct Laplacian, so we use edge detection stats.
 */
async function checkBlur(inputPath) {
    try {
        const image = sharp(inputPath);
        const { width, height } = await image.metadata();

        // Convert to grayscale for analysis
        const stats = await image
            .grayscale()
            .convolve({
                width: 3,
                height: 3,
                kernel: [0, -1, 0, -1, 4, -1, 0, -1, 0] // Laplace Kernel
            })
            .stats();

        // A approximation: high standard deviation in edge image = sharp
        // low std dev = blurry
        const blurScore = stats.channels[0].stdev;

        console.log(`[Validation] Blur Score for ${path.basename(inputPath)}: ${blurScore}`);

        // Production Threshold: 5.0 (Lower to avoid false positives on smooth fabrics)
        const BLUR_THRESHOLD = 5.0;

        return {
            isBlurry: blurScore < BLUR_THRESHOLD,
            score: blurScore
        };

    } catch (error) {
        console.warn("Blur check failed:", error);
        return { isBlurry: false, score: 100 }; // Fail open
    }
}

module.exports = {
    preprocessImage,
    checkBlur,
    postProcessImage
};

/**
 * Polishes the generated AI output.
 * - Decodes Base64
 * - Validates content (check for black/empty images)
 * - Enhances quality (mild sharpen, contrast)
 * - Returns optimized Buffer usually as JPEG/PNG
 * 
 * @param {string} base64String - Raw output from AI model
 * @returns {Promise<string>} - Polished Base64 Data URI
 */
async function postProcessImage(base64String) {
    try {
        // 1. Decode
        const cleanBase64 = base64String.replace(/^data:image\/\w+;base64,/, "");
        const inputBuffer = Buffer.from(cleanBase64, 'base64');
        const image = sharp(inputBuffer);

        const metadata = await image.metadata();

        // 2. Output Validation
        // Check for "Black Image" failure (common in diffusion models)
        // We can do this by looking at stats.mean
        const stats = await image.stats();
        const brightness = (stats.channels[0].mean + stats.channels[1].mean + stats.channels[2].mean) / 3;

        if (brightness < 5) {
            throw new Error("Generated image is too dark/black. Model failure detected.");
        }

        // 3. Polish Pipeline
        const processedBuffer = await image
            // Mild Sharpening to remove "AI blur"
            .sharpen({
                sigma: 1.0,
                m1: 0.5,
                m2: 0.5,
                x1: 2,
                y2: 10,
                y3: 20,
            })
            // Normalize contrast (auto-levels) usually looks better
            .modulate({
                brightness: 1.0,
                saturation: 1.1, // Slight vibrancy boost
            })
            // Ensure format
            .toFormat('png') // PNG for highest quality return to user
            .toBuffer();

        // 4. Return as Data URI
        return `data:image/png;base64,${processedBuffer.toString('base64')}`;

    } catch (error) {
        throw new Error(`Post-processing failed: ${error.message}`);
    }
}
