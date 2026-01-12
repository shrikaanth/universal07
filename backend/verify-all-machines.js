const http = require('http');
const fs = require('fs');

// Helper for HTTP requests
function request(options, body) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: data });
                }
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function verifyAll() {
    const PORT = 5003; // Using the current running port
    const logFile = 'machine_verification_report.txt';
    let logStream = fs.createWriteStream(logFile, { flags: 'w' });

    function log(msg) {
        console.log(msg);
        logStream.write(msg + '\n');
    }

    try {
        log('=== STARTING COMPREHENSIVE VERIFICATION ===');

        // 1. Login
        log('1. Logging in as Admin...');
        const loginRes = await request({
            hostname: 'localhost',
            port: PORT,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { username: 'admin', password: 'password123' });

        if (!loginRes.data.success) {
            log('❌ Login Failed. Aborting.');
            return;
        }
        const token = loginRes.data.token;
        const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
        log('✔ Login Successful');

        // 2. Fetch All Machines
        log('\n2. Fetching All Machines...');
        const machinesRes = await request({
            hostname: 'localhost',
            port: PORT,
            path: '/api/master/machines/all',
            method: 'GET',
            headers
        });

        if (!machinesRes.data.success) {
            log('❌ Failed to fetch machines: ' + machinesRes.data.message);
            return;
        }

        const machines = machinesRes.data.data;
        log(`✔ Found ${machines.length} Machines`);

        let successCount = 0;
        let failCount = 0;
        let skippedCount = 0;

        // 3. Iterate and Verify
        for (const m of machines) {
            log(`\n------------------------------------------------`);
            log(`Checking Machine: [${m.code}] ${m.name} (ID: ${m.id})`);

            // Get Details (Schemes)
            const detailsRes = await request({
                hostname: 'localhost',
                port: PORT,
                path: `/api/master/machines/details/${m.id}`,
                method: 'GET',
                headers
            });

            if (!detailsRes.data.success) {
                log(`❌ Failed to get details. Error: ${detailsRes.data.message}`);
                failCount++;
                continue;
            }

            const details = detailsRes.data.data;
            if (!details.schemes || details.schemes.length === 0) {
                log(`⚠ No Schemes defined. Skipping calculation test.`);
                skippedCount++;
                continue;
            }

            // Find valid scheme/variant
            const scheme = details.schemes[0];
            if (!scheme.variants || scheme.variants.length === 0) {
                log(`⚠ Scheme '${scheme.scheme_name}' has no variants. Skipping.`);
                skippedCount++;
                continue;
            }

            const variant = scheme.variants[0];
            log(`  -> Using Scheme: ${scheme.scheme_name}`);
            log(`  -> Using Variant: ${variant.variant_name}`);

            // Test Calculation
            const calcPayload = {
                machine_id: m.id,
                variant_id: variant.id,
                produced_qty: 10000,
                hours_run: 8,
                workers_count: 2,
                size_changeovers: 1
            };

            const calcRes = await request({
                hostname: 'localhost',
                port: PORT,
                path: '/api/production/calculate-preview',
                method: 'POST',
                headers
            }, calcPayload);

            if (calcRes.data.success) {
                log(`  ✔ Calculation SUCCESS`);
                log(`  -> Total Incentive: ${calcRes.data.totalIncentive}`);
                successCount++;
            } else {
                log(`  ❌ Calculation FAILED`);
                log(`  -> Error: ${calcRes.data.message}`);
                failCount++;
            }
        }

        log('\n================================================');
        log(`SUMMARY:`);
        log(`Total Machines: ${machines.length}`);
        log(`✔ Fully Functional: ${successCount}`);
        log(`⚠ No Config/Skipped: ${skippedCount}`);
        log(`❌ Failures: ${failCount}`);
        log('================================================');

    } catch (e) {
        log('CRITICAL SCRIPT ERROR: ' + e.message);
    } finally {
        logStream.end();
    }
}

verifyAll();
