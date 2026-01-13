const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const logger = require('../utils/logger');

/**
 * Run Virtual Try-On via Kaggle Bridge (Free Tier)
 * @param {string} personImagePath - Local path to person image
 * @param {string} garmentImagePath - Local path to garment image
 * @param {string} modelVersion - Model version tag (v1, v2, etc)
 * @returns {Promise<string>} - URL of the generated image (or Base64)
 */
const generateTryOn = async (personImagePath, garmentImagePath, modelVersion = 'v1') => {
    try {
        const kaggleUrl = process.env.KAGGLE_API_URL;
        if (!kaggleUrl) {
            throw new Error("KAGGLE_API_URL is not set. Please run the Kaggle Worker and set this variable.");
        }

        logger.info(`Starting VTON generation via Kaggle Bridge: ${kaggleUrl} [Model: ${modelVersion}]`);

        // FUTURE: If modelVersion === 'v2', use different endpoint or param
        // const endpoint = modelVersion === 'v2' ? `${kaggleUrl}/generate-v2` : `${kaggleUrl}/generate`;

        const formData = new FormData();
        formData.append('person_image', fs.createReadStream(personImagePath));
        formData.append('garment_image', fs.createReadStream(garmentImagePath));

        // Use the /tryon-api endpoint (simplification of what the kaggle script would expose)
        // Note: The Kaggle script needs to respond with a JSON containing 'image' 
        const response = await axios.post(`${kaggleUrl}/generate`, formData, {
            headers: {
                ...formData.getHeaders(),
            },
            timeout: 120000, // 2 minutes timeout for slow GPU queues
            maxBodyLength: Infinity
        });

        if (response.data && response.data.image) {
            logger.info("VTON Generation successful (Kaggle). Polishing output...");

            // --- PHASE 3: OUTPUT POLISH ---
            const { postProcessImage } = require('./imageProcessingService');
            const polishedImage = await postProcessImage(response.data.image);

            return polishedImage;
        } else if (response.data && response.data.error) {
            throw new Error(`Kaggle Worker Error: ${response.data.error}`);
        } else {
            throw new Error("Invalid response from Kaggle Worker");
        }

    } catch (error) {
        logger.error(`VTON Generation failed: ${error.message}`);
        throw error;
    }
};

module.exports = {
    generateTryOn
};
