const http = require('http');

// Helper to make HTTP requests (since we might not have axios or fetch)
function request(options, body) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, headers: res.headers, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, headers: res.headers, data });
                }
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTest() {
    try {
        console.log('1. Logging in as Admin...');
        const loginRes = await request({
            hostname: 'localhost',
            port: 5003,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            username: 'admin',
            password: 'password123'
        });

        if (!loginRes.data.success) {
            console.error('Login Failed:', loginRes.data);
            return;
        }

        const token = loginRes.data.token;
        console.log('✓ Login Successful. Token obtained.');
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        console.log('\n2. Fetching Machines...');
        const machinesRes = await request({
            hostname: 'localhost',
            port: 5000,
            path: '/api/master/machines/all',
            method: 'GET',
            headers
        });

        let machine;
        if (!machinesRes.data.success || machinesRes.data.data.length === 0) {
            console.warn('List API returned no machines. Trying ID 1 as fallback...');
            machine = { id: 1, name: 'Fallback Machine 1' };
        } else {
            machine = machinesRes.data.data[0];
            console.log(`✓ Machine found: ${machine.name} (ID: ${machine.id})`);
        }

        console.log('\n3. Fetching Machine Details (Schemes/Variants)...');
        const detailsRes = await request({
            hostname: 'localhost',
            port: 5003,
            path: `/api/master/machines/details/${machine.id}`,
            method: 'GET',
            headers
        });

        if (!detailsRes.data.success) {
            console.error('Failed to get details:', detailsRes.data);
            const fs = require('fs');
            fs.writeFileSync('error.log', JSON.stringify(detailsRes.data, null, 2));
            return;
        }

        const fullMachine = detailsRes.data.data;
        if (!fullMachine.schemes || fullMachine.schemes.length === 0) {
            console.error('No schemes found for this machine.');
            return;
        }

        const scheme = fullMachine.schemes[0];
        if (!scheme.variants || scheme.variants.length === 0) {
            console.error('No variants found for scheme:', scheme.scheme_name);
            return;
        }

        const variant = scheme.variants[0];
        console.log(`✓ Variant found: ${variant.variant_name} (ID: ${variant.id})`);

        console.log('\n4. Testing Calculation Preview...');
        const payload = {
            machine_id: machine.id,
            variant_id: variant.id,
            produced_qty: 15000, // Arbitrary test amount
            hours_run: 8,
            workers_count: 1,
            size_changeovers: 0
        };

        const calcRes = await request({
            hostname: 'localhost',
            port: 5003,
            path: '/api/production/calculate-preview',
            method: 'POST',
            headers
        }, payload);

        console.log('Response Status:', calcRes.statusCode);
        console.log('Response Data:', JSON.stringify(calcRes.data, null, 2));

        if (calcRes.data.success) {
            console.log('\n✅ TEST SUCCESS: Incentive Calculated!');
        } else {
            console.log('\n❌ TEST FAILED: Calculation Error');
        }

    } catch (error) {
        console.error('Test Error:', error);
    }
}

runTest();
