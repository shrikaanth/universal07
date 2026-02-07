const ExcelJS = require('exceljs');
const path = require('path');
const MASTER_FILE = path.join(__dirname, '../Master_Details.xlsx');

async function debug() {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(MASTER_FILE);
    const sheet = workbook.getWorksheet('CABLE DIVISION');

    // Header logic similar to seed script
    const header = sheet.getRow(1).values;
    let colMachine = -1;
    let colSlab1 = -1;

    header.forEach((val, idx) => {
        if (!val) return;
        const v = val.toString().toLowerCase();
        if (v.includes('machine name')) colMachine = idx;
        if (v.includes('slab-1')) colSlab1 = idx;
    });

    console.log(`Machine Col: ${colMachine}, Slab1 Col: ${colSlab1}`);

    for (let i = 2; i <= 15; i++) {
        const row = sheet.getRow(i);
        const m = row.getCell(colMachine).value;
        const s = row.getCell(colSlab1).value;
        if (m) {
            console.log(`Row ${i} | Machine: ${m} | Slab1 Raw: "${s}"`);
        }
    }
}

debug();
