const axios = require('axios');

const sendEmail = async (options) => {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey || !privateKey) {
        // Fallback or explicit error for debugging
        console.error('❌ EmailJS credentials missing in .env');
        throw new Error('EmailJS credentials (SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY, PRIVATE_KEY) are missing on the server. Please check your .env file.');
    }

    const emailData = {
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: {
            to_email: options.email,
            to_name: options.name || 'User',
            subject: options.subject,
            message: options.message,
            link: options.resetUrl
        }
    };

    try {
        await axios.post('https://api.emailjs.com/api/v1.0/email/send', emailData);
        console.log(`✅ Email sent via EmailJS to ${options.email}`);
    } catch (error) {
        console.error('❌ EmailJS Send Error:', error.response?.data || error.message);
        throw new Error('Failed to send email via EmailJS: ' + (typeof error.response?.data === 'string' ? error.response.data : JSON.stringify(error.response?.data) || error.message));
    }
};

module.exports = sendEmail;
