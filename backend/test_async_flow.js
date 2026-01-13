const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const API_URL = 'http://localhost:5001/api/v1/vton';
const POLLING_INTERVAL = 2000; // 2 seconds

// Test Images 
const PERSON_IMAGE = path.join(__dirname, 'mock_person.jpg');
const GARMENT_IMAGE = path.join(__dirname, 'mock_garment.jpg');

async function createMockImages() {
    console.log("🎨 Creating mock testing images...");
    await sharp({
        create: { width: 500, height: 800, channels: 3, background: { r: 255, g: 0, b: 0 } }
    }).jpeg().toFile(PERSON_IMAGE);

    await sharp({
        create: { width: 500, height: 500, channels: 3, background: { r: 0, g: 255, b: 0 } }
    }).jpeg().toFile(GARMENT_IMAGE);
}

async function runTest() {
    try {
        console.log("🚀 Starting Async VTON Flow Test...");
        await createMockImages();

        // 1. Submit Job
        if (!fs.existsSync(PERSON_IMAGE) || !fs.existsSync(GARMENT_IMAGE)) {
            throw new Error("Test images could not be created.");
        }

        const formData = new FormData();
        formData.append('person_image', fs.createReadStream(PERSON_IMAGE));
        formData.append('garment_image', fs.createReadStream(GARMENT_IMAGE));

        console.log("📤 POST /generate ...");
        const response = await axios.post(`${API_URL}/generate`, formData, {
            headers: { ...formData.getHeaders() }
        });

        if (response.status !== 202) {
            throw new Error(`Unexpected status: ${response.status}`);
        }

        const jobId = response.data.jobId;
        console.log(`✅ Job Started! ID: ${jobId}`);
        console.log(`Current Status: ${response.data.status}`);

        // 2. Poll Status
        console.log("🔄 Polling for updates...");

        let attempts = 0;
        const maxAttempts = 120; // 4 minutes timeout

        const poll = setInterval(async () => {
            attempts++;
            try {
                const statusRes = await axios.get(`${API_URL}/status/${jobId}`);
                const job = statusRes.data;

                process.stdout.write(`\r[Attempt ${attempts}] Status: ${job.status} `);

                if (job.status === 'COMPLETED') {
                    clearInterval(poll);
                    console.log("\n\n🎉 SUCCESS! generation completed.");
                    console.log(`Result Image URL: ${job.resultImage}`);
                    // Verify if result image matches expected static path
                    if (job.resultImage.startsWith('/uploads/')) {
                        console.log("✅ Static path verification passed.");
                    }
                } else if (job.status === 'FAILED') {
                    clearInterval(poll);
                    console.log(`\n\n❌ FAILURE: Job failed.`);
                    console.log(`Error: ${job.error}`);
                    // If error is related to Kaggle, that's expected and technically a "Pass" for the Async Logic
                    if (job.error.includes("Kaggle") || job.error.includes("connect")) {
                        console.log("ℹ️ (This failure is expected if Kaggle worker is offline, but confirms Async flow handles errors correctly.)");
                    }
                } else if (attempts >= maxAttempts) {
                    clearInterval(poll);
                    console.log("\n\n⚠️ TIMEOUT: Polling limit reached.");
                }

            } catch (err) {
                console.error("\nPolling Error:", err.message);
            }
        }, POLLING_INTERVAL);

    } catch (error) {
        console.error("\n❌ Test Failed:", error.response ? error.response.data : error.message);
    }
}

runTest();
