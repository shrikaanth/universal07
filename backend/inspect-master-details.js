const ExcelJS = require('exceljs');
const path = require('path');

const filePath = path.join(__dirname, '../Master_Details.xlsx');

async function inspect() {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    console.log('Worksheets:');
    workbook.eachSheet(sheet => {
        console.log(`- ${sheet.name}`);
        const rows = sheet.getRows(1, 6); // Header + 5 Data
        if (rows) {
            rows.forEach((r, i) => {
                console.log(`  Row ${i + 1}:`, JSON.stringify(r.values));
            });
        }
    });
}

inspect();
