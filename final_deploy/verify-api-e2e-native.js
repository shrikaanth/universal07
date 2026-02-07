const http = require('http');
const { pool } = require('./config/database');

function postRequest(path, data, token = null) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 5004,
            path: '/api' + path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        reject('Invalid JSON response: ' + body);
                    }
                } else {
                    reject(`Request failed with status ${res.statusCode}: ${body}`);
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(postData);
        req.end();
    });
}

async function runTest() {
    console.log('Starting Native E2E Test...');
    try {
        // 1. Login
        console.log('Logging in...');
        const loginData = await postRequest('/auth/login', { username: 'admin', password: 'password123' });
        const token = loginData.token;
        if (!token) throw new Error('No token received');
        console.log('Login successful.');

        // 2. Get Machine
        const [machines] = await pool.query('SELECT id FROM machines WHERE name = "PVC (R) DEPARTMENT"');
        if (!machines.length) throw new Error('PVC Machine not found');
        const machineId = machines[0].id;

        // 3. Preview
        console.log('Testing Preview...');
        const preview = await postRequest('/production/calculate-preview', {
            machine_id: machineId,
            cable_diameter: 20,
            produced_qty: 2500,
            faults_repaired: 2,
            size_changeovers: 1,
            hours_run: 8
        }, token);

        if (!preview.success) throw new Error('Preview failed');
        if (preview.faultsRepairedIncentive !== 20)
            throw new Error(`Fault Bonus mismatch. Expected 20, got ${preview.faultsRepairedIncentive}`);
        console.log('Preview verified. Total Incentive:', preview.totalIncentive);

        // 4. Submit
        console.log('Testing Submission...');
        const entry = await postRequest('/production/entry', {
            machine_id: machineId,
            date: new Date().toISOString().split('T')[0],
            shift: 'A',
            cable_diameter: 20,
            produced_qty: 2500,
            faults_repaired: 2,
            size_changeovers: 1,
            hours_run: 8
        }, token);

        if (!entry.success) throw new Error('Submission failed');
        console.log('Submission successful. Entry ID:', entry.entryId);

        // 5. DB Check
        const [rows] = await pool.query('SELECT * FROM production_entries WHERE id = ?', [entry.entryId]);
        if (!rows.length) throw new Error('DB Verify failed: Entry not found');
        if (rows[0].faults_repaired !== 2) throw new Error('DB Verify failed: faults_repaired mismatch');

        console.log('DB Verification passed.');
        console.log('SUCCESS: All checks passed.');
        process.exit(0);

    } catch (e) {
        console.error('TEST FAILED:', e);
        process.exit(1);
    }
}

runTest();
