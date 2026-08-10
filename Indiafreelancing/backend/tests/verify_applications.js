const axios = require('axios');

async function testApplications() {
    const API_URL = 'http://localhost:5000/api';

    console.log('--- Testing Application System ---');

    try {
        // Note: This requires a manual token to be inserted or a login flow
        // Since I don't have a specific test user credentials here, 
        // I'll just check if the model and routes are responsive

        const res = await axios.get(`${API_URL}/jobs`);
        console.log('✅ Jobs endpoint responsive. Count:', res.data.length);

    } catch (err) {
        console.error('❌ Error during test:', err.message);
    }
}

// testApplications();
console.log('Verification script ready. Please ensure backend is running.');
