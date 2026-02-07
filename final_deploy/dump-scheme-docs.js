const { pool } = require('./config/database');
const fs = require('fs');
const path = require('path');

async function dumpDocs() {
    console.log('Generating Incentive Documentation...');

    // Fetch all active schemes with machines and variants
    const [rows] = await pool.query(`
        SELECT m.name as machine_name, s.scheme_name, v.variant_name, 
               sl.slab_order, sl.from_qty, sl.to_qty, sl.rate_value, sl.rate_unit
        FROM machines m
        JOIN incentive_schemes s ON m.id = s.machine_id
        JOIN scheme_variants v ON s.id = v.scheme_id
        JOIN scheme_slabs sl ON v.id = sl.variant_id
        WHERE s.is_active = true AND v.is_active = true
        ORDER BY m.name, v.variant_name, sl.slab_order
    `);

    let md = '# Incentive Scheme Master Definitions\n\n';
    md += '**Calculation Method:** Flat Rate on Total Quantity (unless otherwise specified).\n';
    md += '**Default Unit:** Rs Per Meter (Rs/mtr) or Rs Per 100 Meter (Rs/100mtr) as detected from Master File.\n\n';
    md += '| Machine Name | Variant | Slab Order | Range | Rate | Unit |\n';
    md += '| :--- | :--- | :--- | :--- | :--- | :--- |\n';

    rows.forEach(r => {
        let range = `${r.from_qty} - ${r.to_qty ? r.to_qty : 'Infinity'}`;
        md += `| ${r.machine_name} | ${r.variant_name} | ${r.slab_order} | ${range} | ${r.rate_value} | ${r.rate_unit} |\n`;
    });

    const outputPath = path.join(__dirname, '../incentive_scheme_definitions.md');
    fs.writeFileSync(outputPath, md);
    console.log(`Documentation written to ${outputPath}`);
    process.exit(0);
}

dumpDocs();
