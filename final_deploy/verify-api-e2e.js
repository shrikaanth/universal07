const axios = require('axios');
const { pool } = require('./config/database');

const API_URL = 'http://localhost:5000/api';

// You need to authenticate first to get a token.
// Assuming we have a test admin user or we can seed one.
async function runE2E() {
    console.log('Starting E2E API Verification...');

    try {
        // 1. Get Token
        // This relies on the 'admin' / 'password123' user existing.
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'admin',
            password: 'password123'
        });

        if (!loginRes.data.token) throw new Error('Login failed: ' + loginRes.data.message);
        const token = loginRes.data.token;
        console.log('Login successful. Token acquired.');

        // 2. Find PVC Machine ID
        const [machines] = await pool.query('SELECT id FROM machines WHERE name = "PVC (R) DEPARTMENT"');
        if (!machines.length) throw new Error('PVC Machine not found');
        const machineId = machines[0].id;

        // 3. Test Preview Calculation (With Faults and Diameter)
        // Scenario: Dia 2.0 (Variant "25.1-40" or similar? NO. 2.0 matches "1.0 up to 55" ? Wait.)
        // PVC Data:
        // "1.0 up to 55" => Min 1.0 Max 55.
        // "2.0 55.1 to 65" => Max 65 ?? The dump is messy.
        // Let's use Qty 2500 and Dia 20.
        // And Faults = 2.

        console.log(`Calculating Preview for Machine ${machineId}...`);
        const previewRes = await axios.post(`${API_URL}/production/calculate-preview`, {
            machine_id: machineId,
            cable_diameter: 20, // Should auto-select a variant
            produced_qty: 2500,
            faults_repaired: 2,
            size_changeovers: 1, // Let's try changeover too
            hours_run: 8
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Preview Response:', JSON.stringify(previewRes.data, null, 2));

        if (!previewRes.data.success) throw new Error('Preview failed');
        if (previewRes.data.faultsRepairedIncentive !== 20) throw new Error(`Expected Fault Bonus 20, got ${previewRes.data.faultsRepairedIncentive}`);

        console.log('Preview Verified.');

        // 4. Submit Entry
        console.log('Submitting Entry...');
        const entryRes = await axios.post(`${API_URL}/production/entry`, {
            machine_id: machineId,
            date: new Date().toISOString().split('T')[0],
            shift: 'A',
            cable_diameter: 20,
            produced_qty: 2500,
            faults_repaired: 2,
            size_changeovers: 1,
            hours_run: 8
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Entry Response:', JSON.stringify(entryRes.data, null, 2));

        if (!entryRes.data.success) throw new Error('Entry submission failed');

        // 5. Verify Database
        const entryId = entryRes.data.entryId;
        const [rows] = await pool.query('SELECT * FROM production_entries WHERE id = ?', [entryId]);
        if (!rows.length) throw new Error('Entry not found in DB');
        const row = rows[0];

        if (row.faults_repaired !== 2) throw new Error(`DB stored faults_repaired = ${row.faults_repaired}, expected 2`);

        console.log('Database Verification passed.');
        console.log('SUCCESS: End-to-End API Test passed!');
        process.exit(0);

    } catch (error) {
        console.error('E2E Test Failed:', error.response?.data || error.message);
        process.exit(1);
    }
}

runE2E();
