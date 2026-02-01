const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5001/api/v1/vton/generate';
const BLURRY_IMAGE_PATH = path.join(__dirname, 'blurry_person.jpg');
const GARMENT_IMAGE_PATH = path.join(__dirname, '../frontend/public/images/shirt.jpg');

async function testValidation() {
    try {
        console.log('Testing Blur Rejection...');

        if (!fs.existsSync(BLURRY_IMAGE_PATH)) {
            console.error("Run create_blurry_image.js first!");
            return;
        }

        const formData = new FormData();
        formData.append('person_image', fs.createReadStream(BLURRY_IMAGE_PATH));
        formData.append('garment_image', fs.createReadStream(GARMENT_IMAGE_PATH));

        const response = await axios.post(API_URL, formData, {
            headers: { ...formData.getHeaders() },
            validateStatus: (_status) => true // Don't throw on error status
        });

        console.log(`Response Status: ${response.status}`);
        console.log('Response Data:', JSON.stringify(response.data, null, 2));

        if (response.status === 400 && response.data.message.includes('blurry')) {
            console.log('\n✅ TEST PASSED: Blurry image was correctly rejected.');
        } else {
            console.log('\n❌ TEST FAILED: API did not reject the image as expected.');
        }

    } catch (error) {
        console.error('Test Error:', error.message);
    }
}

testValidation();
