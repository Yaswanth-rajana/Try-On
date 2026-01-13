const sharp = require('sharp');
const path = require('path');

const inputPath = path.join(__dirname, '../frontend/public/images/dress.jpg'); // Using dress.jpg as a "person" placeholder for testing
const outputPath = path.join(__dirname, 'blurry_person.jpg');

async function createBlurry() {
    try {
        await sharp(inputPath)
            .blur(20) // Heavy blur
            .toFile(outputPath);
        console.log(`Created blurry test image at: ${outputPath}`);
    } catch (err) {
        console.error("Error creating blurry image:", err);
    }
}

createBlurry();
