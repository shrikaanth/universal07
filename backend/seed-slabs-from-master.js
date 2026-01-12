const ExcelJS = require('exceljs');
const { pool } = require('./config/database');
const path = require('path');
require('dotenv').config();

const MASTER_FILE = path.join(__dirname, '../Master_Details.xlsx');

async function seedSlabsFromMaster() {
    console.log('Seeding Slabs from Master_Details.xlsx...');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(MASTER_FILE);

    const sheet = workbook.getWorksheet('CABLE DIVISION');
    if (!sheet) {
        console.error('Sheet "CABLE DIVISION" not found');
        return;
    }

    const header = sheet.getRow(1).values;
    let colMachine = -1;
    let colSlab1 = -1;
    let colSlab2 = -1;
    let colSlab3 = -1;

    header.forEach((val, idx) => {
        if (!val) return;
        const v = val.toString().toLowerCase();
        if (v.includes('machine name')) colMachine = idx;
        if (v.includes('slab-1')) colSlab1 = idx;
        if (v.includes('slab-2')) colSlab2 = idx;
        if (v.includes('slab-3')) colSlab3 = idx;
    });

    console.log(`Columns: Machine=${colMachine}, Slab1=${colSlab1}, Slab2=${colSlab2}, Slab3=${colSlab3}`);

    if (colMachine === -1) {
        console.error('Machine column not found');
        return;
    }

    let updatedCount = 0;
    const processedMachines = new Set();

    for (let i = 2; i <= sheet.rowCount; i++) {
        const row = sheet.getRow(i);
        const machineName = row.getCell(colMachine).value;
        if (!machineName) continue;

        const [machines] = await pool.query('SELECT id FROM machines WHERE name = ?', [machineName.toString().trim()]);
        if (machines.length === 0) continue;
        const machineId = machines[0].id;

        if (processedMachines.has(machineId)) {
            // console.log(`Skipping duplicate/secondary row for ${machineName} (Row ${i})`);
            continue;
        }

        const [schemes] = await pool.query('SELECT id FROM incentive_schemes WHERE machine_id = ?', [machineId]);
        let schemeId;
        if (schemes.length > 0) {
            schemeId = schemes[0].id;
        } else {
            const [res] = await pool.query('INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, is_active) VALUES (?, ?, "FLAT_ON_TOTAL", true)', [machineId, `Scheme - ${machineName}`]);
            schemeId = res.insertId;
        }

        const [variants] = await pool.query('SELECT id FROM scheme_variants WHERE scheme_id = ? AND variant_name = "Standard"', [schemeId]);
        let variantId;
        if (variants.length > 0) {
            variantId = variants[0].id;
            await pool.query('DELETE FROM scheme_slabs WHERE variant_id = ?', [variantId]);
        } else {
            const [res] = await pool.query('INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active) VALUES (?, "Standard", "{}", true)', [schemeId]);
            variantId = res.insertId;
        }

        const slabCols = [colSlab1, colSlab2, colSlab3].filter(c => c !== -1);
        let slabOrder = 1;
        let inserted = 0;

        for (const colIdx of slabCols) {
            const val = row.getCell(colIdx).value;
            if (val) {
                const parsed = parseSlabString(val.toString());
                if (parsed) {
                    await pool.query(
                        `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit, source_ref)
                         VALUES (?, ?, ?, ?, ?, ?, 'Master_Details')`,
                        [variantId, slabOrder++, parsed.from, parsed.to, parsed.rate, parsed.unit]
                    );
                    inserted++;
                    console.log(`Row ${i} (${machineName}): Inserted Slab ${parsed.from}-${parsed.to} @ ${parsed.rate} ${parsed.unit}`);
                }
            }
        }

        if (inserted > 0) {
            updatedCount++;
            processedMachines.add(machineId); // Mark as processed ONLY if we inserted slabs
        }
    }

    console.log(`Updated Slabs for ${updatedCount} machines.`);
    process.exit(0);
}

function parseSlabString(str) {
    let s = str.toLowerCase();
    s = s.replace(/rs\./g, '');
    s = s.replace(/rs/g, '');
    s = s.replace(/mtr/g, '');
    s = s.replace(/mrt/g, ''); // Fix typo
    s = s.replace(/per/g, '');
    s = s.replace(/\s+/g, ' ').trim();

    const parts = s.split('@');
    if (parts.length < 2) {
        // Fallback for missing @
        const m = s.match(/(.*?)(\d+(\.\d+)?)\s*$/); // Match last number
        if (m) {
            // m[1] is range, m[2] is rate
            if (m[2]) {
                // Reconstruct parts
                // parts = [m[1], m[2]];
                // Actually just proceed
                const rangePart = m[1].trim();
                const ratePart = m[2].trim();
                return parseParts(rangePart, ratePart, str);
            }
        }
        return null;
    }

    return parseParts(parts[0].trim(), parts[1].trim(), str);
}

function parseParts(rangePart, ratePart, originalStr) {
    const rateMatch = ratePart.match(/(\d+(\.\d+)?)/);
    if (!rateMatch) return null;
    const rate = parseFloat(rateMatch[1]);

    let from = 0;
    let to = null;

    if (rangePart.includes('above') || rangePart.includes('>')) {
        const m = rangePart.match(/(\d+)/);
        if (m) from = parseFloat(m[1]) + 1;
    } else if (rangePart.includes('-')) {
        const m = rangePart.match(/(\d+)\s*-\s*(\d+)/);
        if (m) {
            from = parseFloat(m[1]);
            to = parseFloat(m[2]);
        }
    } else {
        const f = parseFloat(rangePart);
        if (!isNaN(f)) from = f;
    }

    // Unit Detection
    let unit = 'Rs_per_100mtr';
    const rawLower = originalStr.toLowerCase();
    if (rawLower.includes('per mtr') || rawLower.includes('/mtr')) {
        unit = 'Rs_per_mtr';
    } else if (rawLower.includes('100')) {
        unit = 'Rs_per_100mtr';
    } else if (rate < 10) {
        unit = 'Rs_per_mtr';
    }

    return { from, to, rate, unit };
}

seedSlabsFromMaster();
