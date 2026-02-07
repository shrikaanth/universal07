
const axios = require('axios');

const jwt = require('jsonwebtoken');
const SECRET = 'ucl_incentive_secret_key_2026_change_in_production';

async function testApi() {
    const token = jwt.sign({ userId: 1, role: 'admin' }, SECRET, { expiresIn: '1h' });

    const payload = {
        machine_id: 50,
        variant_id: 56,
        produced_qty: "50000",
        hours_run: 8,
        workers_count: 2,
        size_changeovers: 0,
        faults_repaired: 0,
        addons: [],
        dynamic_inputs: {
            cable_diameter: 2.5,
            no_of_cores: 4
        }
    };

    try {
        console.log('Sending request to localhost:5004...');
        const res = await axios.post('http://localhost:5004/api/production/calculate-preview', payload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Status:', res.status);
        console.log('Data:', JSON.stringify(res.data, null, 2));
    } catch (err) {
        console.error('API Error:', err.message);
        if (err.response) {
            console.error('Response Data:', err.response.data);
        }
    }
}

testApi();
