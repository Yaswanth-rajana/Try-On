const axios = require('axios');
const cloudinary = require('cloudinary').v2;
const ip = require('ip');
const dns = require('dns');
const { URL } = require('url');
const logger = require('../utils/logger');
const cheerio = require('cheerio');
const crypto = require('crypto');


// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif',
    'image/bmp',
    'image/svg+xml'
];

/**
 * Validates if the given IP address is public.
 * @param {string} hostname - The hostname to resolve and validate.
 * @returns {Promise<boolean>} - True if public, false if private or invalid.
 */
const isPublicIp = (hostname) => {
    return new Promise((resolve, reject) => {
        dns.lookup(hostname, (err, address) => {
            if (err) {
                return reject(err);
            }
            // Check if the IP is private
            if (ip.isPrivate(address)) {
                return resolve(false);
            }
            resolve(true);
        });
    });
};

/**
 * @desc    Fetch image from URL, validate, and return secure URL
 * @route   POST /api/fetch-image
 * @access  Public
 */
const fetchImage = async (req, res, next) => {
    let { imageUrl } = req.body;

    if (!imageUrl) {
        return res.status(400).json({ message: 'imageUrl is required' });
    }

    try {
        // 1. Validate URL format
        let parsedUrl;
        try {
            parsedUrl = new URL(imageUrl);
        } catch (error) {
            return res.status(400).json({ message: 'Invalid URL format' });
        }

        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            return res.status(400).json({ message: 'Only HTTP/HTTPS URLs are allowed' });
        }

        // 2. SSRF Protection: Check if hostname resolves to a public IP
        try {
            const isPublic = await isPublicIp(parsedUrl.hostname);
            if (!isPublic) {
                logger.warn(`SSRF Attempt blocked: ${imageUrl} resolves to a private IP`);
                return res.status(400).json({ message: 'Access to private networks is denied' });
            }
        } catch (dnsError) {
            logger.error(`DNS resolution failed for ${imageUrl}: ${dnsError.message}`);
            return res.status(400).json({ message: 'Failed to resolve hostname' });
        }

        // 3. Fetch Image with Axios
        let response;
        try {
            response = await axios.get(imageUrl, {
                responseType: 'arraybuffer',
                maxContentLength: MAX_IMAGE_SIZE, // axios option to limit size
                maxBodyLength: MAX_IMAGE_SIZE, // axios option to limit body size
                timeout: 5000, // 5 seconds timeout
                headers: {
                    'User-Agent': 'Try-On-App-Backend/1.0' // Good practice
                }
            });
        } catch (fetchError) {
            if (fetchError.response) {
                // Server responded with a status code outside 2xx
                if (fetchError.response.status === 404) return res.status(404).json({ message: "Image not found at URL" });
                return res.status(502).json({ message: `Failed to fetch image. Upstream server returned ${fetchError.response.status}` });
            } else if (fetchError.request) {
                // Request was made but no response
                return res.status(502).json({ message: 'Failed to fetch image. No response from server.' });
            } else {
                // Something else happened
                if (fetchError.message.includes('maxContentLength') || fetchError.message.includes('maxBodyLength')) {
                    return res.status(413).json({ message: 'Image too large. Max size is 5MB.' });
                }
                logger.error(`Fetch error: ${fetchError.message}`);
                return res.status(502).json({ message: 'Failed to fetch image' });
            }
        }

        // 4. Validate Content Type
        let contentType = response.headers['content-type'];

        // Handle HTML response (auto-discovery of image)
        if (contentType && contentType.includes('text/html')) {
            const html = response.data.toString('utf-8');
            const $ = cheerio.load(html);
            // Look for Open Graph image, Twitter image, or first visible image
            const ogImage = $('meta[property="og:image"]').attr('content') ||
                $('meta[name="twitter:image"]').attr('content');

            if (ogImage) {
                logger.info(`Found og:image in HTML: ${ogImage}`);
                imageUrl = ogImage; // Update URL to the found image

                // Recursive-ish: Fetch the found image URL
                // We do this inline to keep control and single-level recursion
                try {
                    parsedUrl = new URL(imageUrl); // Validate new URL
                    // Re-check SSRF for new URL
                    const isPublic = await isPublicIp(parsedUrl.hostname);
                    if (!isPublic) return res.status(400).json({ message: 'Redirected image access to private networks is denied' });

                    response = await axios.get(imageUrl, {
                        responseType: 'arraybuffer',
                        maxContentLength: MAX_IMAGE_SIZE,
                        timeout: 5000,
                        headers: { 'User-Agent': 'Try-On-App-Backend/1.0' }
                    });
                    contentType = response.headers['content-type']; // Update content type
                } catch (err) {
                    logger.error(`Failed to fetch extracted image ${imageUrl}: ${err.message}`);
                    return res.status(400).json({ message: 'Found an image on the page, but failed to download it.' });
                }

            } else {
                return res.status(415).json({ message: 'The link matches a webpage, not an image. Please copy the "Image Address" directly.' });
            }
        }

        if (!contentType || !ALLOWED_MIME_TYPES.includes(contentType.toLowerCase())) {
            return res.status(415).json({ message: `Unsupported media type: ${contentType}. Allowed: jpeg, png, webp, avif, gif, bmp, svg.` });
        }

        // 5. Double check buffer size (redundant but safe)
        const imageBuffer = Buffer.from(response.data);
        if (imageBuffer.length > MAX_IMAGE_SIZE) {
            return res.status(413).json({ message: 'Image too large. Max size is 5MB.' });
        }

        // 6. Check for Magic Numbers (Skipped for now, relying on mime type and Cloudinary)

        // 7. Process Image: Cloudinary OR Base64
        const hasCloudinary = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

        let finalImageUrl;
        let finalPublicId = null;

        if (hasCloudinary) {
            try {
                // Upload to Cloudinary
                const result = await new Promise((resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream(
                        {
                            folder: 'try-on-app/fetched-images',
                            resource_type: 'image',
                            fetch_format: 'auto', // Auto-convert to best format for delivery
                            background_removal: "cloudinary_ai", // Trigger background removal add-on
                        },
                        (error, result) => {
                            if (error) reject(error);
                            else resolve(result);
                        }
                    );
                    uploadStream.end(imageBuffer);
                });

                // Capture authoritative public_id from Cloudinary response
                finalPublicId = result.public_id;
                logger.info(`Cloudinary Upload Success: public_id=${finalPublicId}`);

                // Construct URL with background removal transformation
                // Insert /e_background_removal/ after /upload/
                // result.secure_url looks like: https://res.cloudinary.com/cloud_name/image/upload/v12345/folder/id.jpg
                const urlParts = result.secure_url.split('/upload/');
                if (urlParts.length === 2) {
                    finalImageUrl = `${urlParts[0]}/upload/e_background_removal/${urlParts[1]}`;
                    logger.info(`Background removal applied. Original: ${result.secure_url}, Processed: ${finalImageUrl}`);
                } else {
                    finalImageUrl = result.secure_url; // Fallback if URL structure is unexpected
                }
            } catch (uploadError) {
                logger.error(`Cloudinary upload failed: ${uploadError.message}`);
                // Fallback to base64 if upload fails
                finalImageUrl = `data:${contentType};base64,${imageBuffer.toString('base64')}`;
            }
        } else {
            // Fallback: Base64
            finalImageUrl = `data:${contentType};base64,${imageBuffer.toString('base64')}`;
        }

        // Calculate SHA-256 hash for duplicate detection
        const imageHash = crypto.createHash('sha256').update(imageBuffer).digest('hex');

        // 8. Return Response
        return res.status(200).json({
            imageUrl: finalImageUrl, // Transparent URL (for backward compatibility and primary use)
            originalUrl: hasCloudinary ? finalImageUrl.replace('/e_background_removal/', '/') : finalImageUrl,
            publicId: finalPublicId, // Use the real ID captured from upload
            imageHash: imageHash,
        });

    } catch (error) {
        logger.error(`fetchImage Controller Error: ${error.message}`);
        next(error);
    }
};

module.exports = {
    fetchImage
};
