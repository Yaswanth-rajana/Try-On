const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5001/api/v1/vton/generate';

// Adjust these paths to valid images on your system
const PERSON_IMAGE_PATH = path.join(__dirname, '../frontend/public/images/dress.jpg');
const GARMENT_IMAGE_PATH = path.join(__dirname, '../frontend/public/images/shirt.jpg');

async function testVton() {
    try {
        console.log('Preparing VTON test request...');
        console.log(`Person Image: ${PERSON_IMAGE_PATH}`);
        console.log(`Garment Image: ${GARMENT_IMAGE_PATH}`);

        if (!fs.existsSync(PERSON_IMAGE_PATH) || !fs.existsSync(GARMENT_IMAGE_PATH)) {
            console.error('Error: Test images not found!');
            return;
        }

        const formData = new FormData();
        formData.append('person_image', fs.createReadStream(PERSON_IMAGE_PATH));
        formData.append('garment_image', fs.createReadStream(GARMENT_IMAGE_PATH));

        console.log(`Sending POST request to ${API_URL}...`);

        // Note: When using axios with FormData in Node, headers need to be set
        const response = await axios.post(API_URL, formData, {
            headers: {
                ...formData.getHeaders(),
            },
            timeout: 60000 // 60s timeout for AI generation
        });

        console.log('✅ Success! Response received:');
        console.log(JSON.stringify(response.data, null, 2));

        if (response.data.imageUrl) {
            console.log('\nGenerated Image URL:', response.data.imageUrl);
        }

    } catch (error) {
        console.error('❌ Test Failed:');
        if (error.response) {
            console.error(`Status: ${error.response.status}`);
            console.error('Data:', error.response.data);
        } else {
            console.error(error.message);
        }
    }
}

testVton();
