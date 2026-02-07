const axios = require('axios');
const { pool } = require('./config/database');
const jwt = require('jsonwebtoken');

async function testPreviewRoute() {
    try {
        console.log('--- Testing POST /api/production/calculate-preview ---');

        // 1. Generate Token
        // Assuming we have a user seeded. Or just mock it if we can't login.
        // But backend requires valid token.
        // Let's create a temp token signed with secret from .env

        // Need JWT_SECRET
        const secret = 'ucl_incentive_secret_key_2026_change_in_production'; // from .env
        const token = jwt.sign({ id: 1, username: 'admin', role: 'admin' }, secret, { expiresIn: '1h' });

        const machineId = 6; // 120 EXT
        const qty = 12000;
        const dia = 20;

        const payload = {
            machine_id: machineId,
            produced_qty: qty,
            cable_diameter: dia,
            hours_run: 8,
            workers_count: 2,
            size_changeovers: 0,
            faults_repaired: 2 // TEST THIS
        };

        const response = await axios.post('http://localhost:5004/api/production/calculate-preview', payload, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));

        if (response.data.success) {
            console.log('SUCCESS: Preview calculation worked.');
            // Check if faultsRepairedIncentive > 0
            if (response.data.faultsRepairedIncentive > 0) {
                console.log(`Faults Bonus Applied: ${response.data.faultsRepairedIncentive}`);
            } else {
                console.log('WARNING: No Faults Bonus - Check if machine has bonus rules.');
            }
        } else {
            console.log('FAILURE:', response.data.message);
        }

    } catch (error) {
        if (error.response) {
            console.error('API Error:', error.response.status, error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    } finally {
        process.exit();
    }
}

testPreviewRoute();
