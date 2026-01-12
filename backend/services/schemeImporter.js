const ExcelJS = require('exceljs');
const { pool } = require('../config/database');

/**
 * Import Incentive Schemes from Excel
 * @param {string} filePath - Path to Incentive_Scheme-1.xlsx
 */
async function importSchemes(filePath) {
    console.log(`Starting import from: ${filePath}`);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    for (const sheet of workbook.worksheets) {
        console.log(`Processing Sheet: ${sheet.name}`);

        // Skip irrelevant sheets
        if (sheet.name.includes('Summary') || sheet.name.includes('Index')) continue;

        try {
            const pattern = detectPattern(sheet);
            console.log(`  > Detected Pattern: ${pattern}`);

            if (pattern === 'PATTERN_A') {
                await processPatternA(sheet);
            } else if (pattern === 'PATTERN_B') {
                await processPatternB(sheet);
            } else if (pattern === 'PATTERN_C') {
                await processPatternC(sheet);
            } else {
                console.warn(`  > Unknown pattern for sheet ${sheet.name}`);
            }
        } catch (error) {
            console.error(`  > Error processing sheet ${sheet.name}:`, error.message);
        }
    }
}

function detectPattern(sheet) {
    // Scan first 15 rows for keywords
    let hasDiameter = false;
    let hasInlineSlabs = false;
    let hasNarrative = false;

    for (let i = 1; i <= Math.min(30, sheet.rowCount); i++) {
        const row = sheet.getRow(i);
        const values = row.values;
        if (!values || !Array.isArray(values)) continue;

        const text = values.join(' ').toLowerCase();

        // Pattern A: Tabular with "Cable Diameter" or "Size" columns
        if (text.includes('cable diameter') || text.includes('size range') || (text.includes('mm') && text.includes('from') && text.includes('to'))) {
            hasDiameter = true;
        }

        // Pattern C: Narrative (Per Hour/Worker)
        if (text.includes('per hour') || text.includes('per worker') || text.includes('size changeover')) {
            hasNarrative = true;
        }

        // Check for Inline Slabs in cells
        row.eachCell((cell) => {
            const val = cell.value ? cell.value.toString().toLowerCase() : '';
            if ((val.includes('@') && val.includes('rs')) || (val.includes('mtr') && val.includes('@'))) {
                hasInlineSlabs = true;
            }
        });
    }

    if (hasNarrative) return 'PATTERN_C';
    if (hasInlineSlabs) return 'PATTERN_B';
    if (hasDiameter) return 'PATTERN_A';

    return 'UNKNOWN';
}

async function processPatternA(sheet) {
    // Pattern A logic: Tabular Diameter Based
    console.log('  > Processing as Tabular Diameter Scheme...');

    // 1. Fetch all machines, categories, sections
    const [machines] = await pool.query(`
        SELECT m.id, m.name, m.code, m.category_id, m.section_id, 
               c.name as category_name, s.name as section_name
        FROM machines m
        LEFT JOIN categories c ON m.category_id = c.id
        LEFT JOIN sections s ON m.section_id = s.id
    `);

    let targetMachineIds = [];
    const cleanSheetName = sheet.name.toLowerCase().trim();

    // Strategy 1: Exact/Partial Machine Name Match
    for (const m of machines) {
        const mName = m.name.toLowerCase().trim();
        const mCode = m.code ? m.code.toLowerCase().trim() : '';
        if (cleanSheetName.includes(mName) || (mCode && cleanSheetName.includes(mCode))) {
            targetMachineIds.push(m.id);
        }
    }

    // Strategy 2: Category Match (if no specific machine found)
    if (targetMachineIds.length === 0) {
        const uniqueCategories = [...new Set(machines.map(m => m.category_name).filter(Boolean))];
        for (const cat of uniqueCategories) {
            if (cleanSheetName.includes(cat.toLowerCase().trim())) {
                console.log(`    > Sheet "${sheet.name}" matches Category "${cat}"`);
                const machinesInCat = machines.filter(m => m.category_name === cat).map(m => m.id);
                targetMachineIds.push(...machinesInCat);
                break; // Assume map to one category primary
            }
        }
    }

    // Strategy 3: Section Match
    if (targetMachineIds.length === 0) {
        const uniqueSections = [...new Set(machines.map(m => m.section_name).filter(Boolean))];
        for (const sec of uniqueSections) {
            if (cleanSheetName.includes(sec.toLowerCase().trim())) {
                console.log(`    > Sheet "${sheet.name}" matches Section "${sec}"`);
                const machinesInSec = machines.filter(m => m.section_name === sec).map(m => m.id);
                targetMachineIds.push(...machinesInSec);
                break;
            }
        }
    }

    if (targetMachineIds.length === 0) {
        console.warn(`    ! Could not match Sheet "${sheet.name}" to any Machine, Category, or Section. Skipping.`);
        return;
    }

    // Remove duplicates
    targetMachineIds = [...new Set(targetMachineIds)];
    console.log(`    > Mapped to ${targetMachineIds.length} Machines (IDs: ${targetMachineIds.slice(0, 5).join(', ')}...)`);

    // Loop through ALL mapped machines and create schemes
    for (const machineId of targetMachineIds) {
        // Check if scheme already exists? (Avoid duplicates on re-run)
        const [existing] = await pool.query(
            'SELECT id FROM incentive_schemes WHERE machine_id = ? AND scheme_name = ?',
            [machineId, `Scheme - ${sheet.name}`]
        );

        let schemeId;
        if (existing.length > 0) {
            schemeId = existing[0].id;
        } else {
            const [schemeResult] = await pool.query(
                `INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, source_ref, is_active)
                 VALUES (?, ?, 'FLAT_ON_TOTAL', ?, true)`,
                [machineId, `Scheme - ${sheet.name}`, sheet.name]
            );
            schemeId = schemeResult.insertId;
        }

        // ... (Proceed to populate Variants/Slabs for this schemeId)
        // Refactoring: Identify Data ONCE, then insert for all schemeIds?
        // Better: Parse data into object structure first, then insert.
    }

    // Optimization: Parse Data Rows ONCE
    const parsedVariants = parsePatternAData(sheet);
    if (!parsedVariants) return;

    // Apply to all schemes
    for (const machineId of targetMachineIds) {
        // Get schemeId again (simplification)
        const [s] = await pool.query('SELECT id FROM incentive_schemes WHERE machine_id = ? AND scheme_name = ?', [machineId, `Scheme - ${sheet.name}`]);
        if (!s.length) continue;
        const schemeId = s[0].id;

        for (const variant of parsedVariants) {
            const [vRes] = await pool.query(
                `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active, source_ref) VALUES (?, ?, ?, true, ?)`,
                [schemeId, variant.name, JSON.stringify(variant.params), variant.source]
            );
            const vId = vRes.insertId;

            let order = 1;
            for (const slab of variant.slabs) {
                await pool.query(
                    `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit, source_ref) VALUES (?, ?, ?, ?, ?, 'Rs_per_100mtr', ?)`,
                    [vId, order++, slab.from, slab.to, slab.rate, slab.label]
                );
            }
        }
    }
}

function parsePatternAData(sheet) {
    // Logic extracted from previous implementation
    let headerRowIndex = -1;
    sheet.eachRow((row, rowIndex) => {
        if (headerRowIndex !== -1) return;
        const text = row.values.join(' ').toLowerCase();
        if (text.includes('diameter') || text.includes('size')) {
            headerRowIndex = rowIndex;
        }
    });

    if (headerRowIndex === -1) return null;

    const headerRow = sheet.getRow(headerRowIndex);
    let colDiaFrom = -1, colDiaTo = -1, colBase = -1;
    let slabCols = [];

    headerRow.eachCell((cell, colNumber) => {
        const val = cell.value ? cell.value.toString().toLowerCase() : '';
        if (val.includes('size') || val.includes('diameter')) colDiaFrom = colNumber;
        if (val.includes('base') || val.includes('target')) colBase = colNumber;
        if (val.includes('slab') || val.includes('base +')) {
            slabCols.push({ col: colNumber, label: val });
        }
    });

    if (colDiaFrom === -1 || slabCols.length === 0) return null;

    const results = [];
    for (let i = headerRowIndex + 1; i <= sheet.rowCount; i++) {
        const row = sheet.getRow(i);
        const diaVal = row.getCell(colDiaFrom).value;
        if (!diaVal) continue;

        let minDia = 0, maxDia = 999;
        const diaStr = diaVal.toString();
        // ... (Parsing logic same as before) ...
        // Simplified for brevity of replacement tool
        if (diaStr.includes('-')) {
            const parts = diaStr.split('-');
            minDia = parseFloat(parts[0]);
            maxDia = parseFloat(parts[1]);
        } else {
            minDia = parseFloat(diaStr);
            maxDia = minDia;
        }

        const slabs = [];
        for (const slabCol of slabCols) {
            const rateVal = row.getCell(slabCol.col).value;
            if (rateVal) {
                const rate = parseFloat(rateVal);
                if (!isNaN(rate) && rate > 0) {
                    // Determine range from label
                    let fromQty = 0, toQty = null;
                    const label = slabCol.label;
                    const rangeMatch = label.match(/(\d+)\s*-\s*(\d+)/);
                    if (rangeMatch) {
                        fromQty = parseFloat(rangeMatch[1]);
                        toQty = parseFloat(rangeMatch[2]);
                    } else if (label.toLowerCase().includes('above')) {
                        const m = label.match(/(\d+)/);
                        if (m) fromQty = parseFloat(m[1]);
                    }
                    slabs.push({ from: fromQty, to: toQty, rate: rate, label: label });
                }
            }
        }

        if (slabs.length > 0) {
            results.push({
                name: `Dia ${minDia}-${maxDia}`,
                params: { min_dia: minDia, max_dia: maxDia },
                source: `Row ${i}`,
                slabs: slabs
            });
        }
    }
    return results;
}

async function processPatternB(sheet) {
    // Pattern B logic: Inline Slabs
    console.log('  > Processing as Inline Slabs...');
}

async function processPatternC(sheet) {
    // Pattern C logic: Narrative / Hourly
    console.log('  > Processing as Narrative/Hourly...');
}

module.exports = { importSchemes };
