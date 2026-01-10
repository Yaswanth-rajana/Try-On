const axios = require('axios');

const API_URL = 'http://localhost:5001/api/v1/auth';

const testAuth = async () => {
    try {
        const email = `test${Date.now()}@example.com`;
        const password = 'Password123!';
        const name = 'Test User';

        console.log('1. Testing Signup...');
        const signupRes = await axios.post(`${API_URL}/signup`, {
            name,
            email,
            password
        });
        console.log('✅ Signup Successful:', signupRes.data.email);

        console.log('2. Testing Login...');
        const loginRes = await axios.post(`${API_URL}/login`, {
            email,
            password
        });
        console.log('✅ Login Successful. Token received.');

        if (loginRes.data.token) {
            console.log('✅ Auth Flow Verified.');
        } else {
            console.log('❌ Login did not return token.');
        }

    } catch (error) {
        console.error('❌ Test Failed:', error.response ? error.response.data : error.message);
    }
};

testAuth();
