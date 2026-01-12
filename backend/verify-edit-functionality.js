const axios = require('axios');
const { pool } = require('./config/database'); // Ensure db connection

const API_URL = 'http://localhost:5004/api'; // Using 5004 as per previous context

let authToken = '';
const machineId = 18; // PVC (R) DEPARTMENT from previous tests

async function login() {
    try {
        const res = await axios.post(`${API_URL}/auth/login`, {
            username: 'admin',
            password: 'password123'
        });
        authToken = res.data.token;
        console.log('✅ Login Successful');
    } catch (error) {
        console.error('❌ Login Failed:', error.message);
        process.exit(1);
    }
}

async function verifySlabEdit() {
    console.log('\n--- Verifying Slab Edit ---');
    let slabId = null;
    // We need a variant_id. Let's fix Variant 60 first and use it.
    await pool.query(`UPDATE scheme_variants SET param_json = '{"min_dia": 1.0, "max_dia": 2.0}' WHERE id = 60`);
    console.log('ℹ️ Fixed Variant 60 params for dynamic lookup');

    // 1. Create a Slab (POST /api/schemes/slab expects variant_id)
    try {
        await axios.post(`${API_URL}/schemes/slab`, {
            variant_id: 60,
            from_qty: 0,
            to_qty: 100,
            rate_value: 1.5,
            rate_unit: 'per_unit'
        }, { headers: { Authorization: `Bearer ${authToken}` } });

        console.log('✅ Slab Created');
    } catch (e) {
        console.error('❌ Slab Creation Failed:', e.response?.data || e.message);
        return;
    }

    // Get the slab ID from DB (variant_id = 60)
    const [slabs] = await pool.query('SELECT id FROM scheme_slabs WHERE variant_id = 60 ORDER BY id DESC LIMIT 1');
    if (slabs.length === 0) {
        console.error('❌ Could not find created slab in DB');
        return;
    }
    slabId = slabs[0].id;
    console.log(`ℹ️ Created Slab ID: ${slabId}`);

    // 2. Edit the Slab via PUT
    try {
        await axios.put(`${API_URL}/schemes/slab/${slabId}`, {
            slab_number: 1, // PUT expects this
            from_qty: 10,
            to_qty: 110,
            rate_value: 2.0,
            rate_unit: 'per_unit'
        }, { headers: { Authorization: `Bearer ${authToken}` } });
        console.log('✅ Slab Update Request Successful');
    } catch (e) {
        console.error('❌ Slab Update Failed:', e.response?.data || e.message);
    }

    // 3. Verify in DB
    const [updatedSlabs] = await pool.query('SELECT * FROM scheme_slabs WHERE id = ?', [slabId]);
    const uSlab = updatedSlabs[0];
    if (uSlab.rate_value == "2.00" && uSlab.from_qty == "10.00") { // MySQL decimals return as strings often
        console.log('✅ Slab DB Verification Successful');
    } else {
        console.error(`❌ Slab DB Verification Failed. Expected 2.0/10, Got ${uSlab.rate_value}/${uSlab.from_qty}`);
    }

    // Clean up
    await pool.query('DELETE FROM scheme_slabs WHERE id = ?', [slabId]);
}

async function verifyEntryEdit() {
    console.log('\n--- Verifying Entry Edit ---');
    let entryId = null;

    // 1. Create Entry
    try {
        const res = await axios.post(`${API_URL}/production/entry`, {
            machine_id: machineId,
            date: '2025-10-30',
            shift: 'A',
            produced_qty: 1000,
            hours_run: 8,
            workers_count: 1,
            size_changeovers: 0,
            cable_diameter: 1.5 // To trigger dynamic variant
        }, { headers: { Authorization: `Bearer ${authToken}` } });

        // Again, assuming response structure. Usually it returns success:true. 
        // I need ID.
    } catch (e) {
        console.error('❌ Entry Creation Failed:', e.response?.data || e.message);
        return;
    }

    // Get ID from DB
    const [entries] = await pool.query('SELECT id, produced_qty FROM production_entries WHERE date = "2025-10-30" ORDER BY id DESC LIMIT 1');
    if (entries.length === 0) { console.error('❌ Entry not found in DB'); return; }
    entryId = entries[0].id;
    console.log(`ℹ️ Created Entry ID: ${entryId}, Qty: ${entries[0].produced_qty}`);

    // 2. Fetch Entry via GET
    try {
        const res = await axios.get(`${API_URL}/production/entry/${entryId}`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        if (res.data.success && res.data.data.id === entryId) {
            console.log('✅ Fetch Entry Successful');
        } else {
            console.error('❌ Fetch Entry Validation Failed');
        }
    } catch (e) {
        console.error('❌ Fetch Entry Failed:', e.message);
    }

    // 3. Edit Entry via PUT (Change Qty to 2000)
    try {
        const res = await axios.put(`${API_URL}/production/entry/${entryId}`, {
            machine_id: machineId,
            date: '2025-10-30',
            shift: 'A',
            produced_qty: 2000,
            hours_run: 8,
            workers_count: 1,
            size_changeovers: 0,
            cable_diameter: 1.5,
            faults_repaired: 1
        }, { headers: { Authorization: `Bearer ${authToken}` } });

        if (res.data.success && res.data.incentive !== undefined) {
            console.log(`✅ Entry Update Successful. New Incentive: ${res.data.incentive}`);
        }
    } catch (e) {
        console.error('❌ Entry Update Failed:', e.response?.data || e.message);
    }

    // 4. Verify DB and Valid Recalculation
    const [updatedEntries] = await pool.query('SELECT * FROM production_entries WHERE id = ?', [entryId]);
    const uEntry = updatedEntries[0];

    // Check Qty
    if (uEntry.produced_qty == 2000 && uEntry.faults_repaired == 1) {
        console.log('✅ Entry DB Verification Successful (Qty & Faults updated)');
    } else {
        console.error(`❌ Entry DB Verification Failed. Expected 2000/1, Got ${uEntry.produced_qty}/${uEntry.faults_repaired}`);
    }

    // Check Calculation
    const [calcs] = await pool.query('SELECT * FROM incentive_calculations WHERE production_entry_id = ?', [entryId]);
    if (calcs.length > 0 && parseFloat(calcs[0].calculated_amount) > 0) {
        console.log(`✅ Calculation Updated in DB. Amount: ${calcs[0].calculated_amount}`);
    } else {
        console.error('❌ Calculation not found or zero');
    }

    // Cleanup
    await pool.query('DELETE FROM incentive_calculations WHERE production_entry_id = ?', [entryId]);
    await pool.query('DELETE FROM production_entries WHERE id = ?', [entryId]);
}

async function run() {
    await login();
    await verifySlabEdit();
    await verifyEntryEdit();
    process.exit(0);
}

run();
