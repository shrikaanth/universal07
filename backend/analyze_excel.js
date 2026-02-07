const ExcelJS = require('exceljs');
const path = require('path');

async function analyzeExcel() {
    const filePath = '/Users/innovizantlabs/universaaal/Universal_final/Incentive_Scheme-1.xlsx';
    console.log(`Reading file: ${filePath}`);

    const workbook = new ExcelJS.Workbook();
    try {
        await workbook.xlsx.readFile(filePath);
        console.log(`Workbook loaded. Sheet Count: ${workbook.worksheets.length}`);

        workbook.eachSheet((worksheet, sheetId) => {
            console.log(`\n---------------------------------------------------`);
            console.log(`Sheet ${sheetId}: "${worksheet.name}"`);
            console.log(`RowCount: ${worksheet.rowCount}, ColumnCount: ${worksheet.columnCount}`);

            // Print first 10 rows to understand structure
            const maxRows = Math.min(worksheet.rowCount, 10);
            for (let i = 1; i <= maxRows; i++) {
                const row = worksheet.getRow(i);
                // content as array of values
                const values = [];
                row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                    let val = cell.value;
                    if (val && typeof val === 'object') {
                        if (val.result) val = val.result; // Formula result
                        else if (val.text) val = val.text; // Rich text
                    }
                    values.push(val);
                });
                if (values.length > 0) {
                    console.log(`Row ${i}:`, JSON.stringify(values));
                }
            }

            // Search for specific typos mentioned by user
            worksheet.eachRow((row, rowNumber) => {
                row.eachCell((cell, colNumber) => {
                    const val = String(cell.value);
                    if (val.includes('4501') && val.includes('5508')) {
                        console.log(`⚠️ FOUND TYPO "4501-5508" in Sheet "${worksheet.name}" Row ${rowNumber} Col ${colNumber}`);
                    }
                    if (val.includes('00:56:00') || (typeof cell.value === 'object' && String(cell.value).includes('0.03888'))) {
                        // Time value 00:56:00 is approx 0.0388 days? No.
                        // Excel stores time as fraction of day. 0:56:00 = 56/1440 = 0.0388...
                        // Just searching distinct values if possible.
                        console.log(`⚠️ Check Row ${rowNumber} Col ${colNumber} for potential time format issue: ${val}`);
                    }
                });
            });
        });

    } catch (error) {
        console.error('Error reading Excel:', error.message);
    }
}

analyzeExcel();
