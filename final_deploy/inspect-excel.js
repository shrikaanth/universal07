const ExcelJS = require('exceljs');
const path = require('path');

async function inspectExcel() {
    const filePath = path.join(__dirname, '../Incentive Schemes/EmployeeMaster.xlsx');
    const workbook = new ExcelJS.Workbook();

    try {
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.getWorksheet(1); // First sheet

        console.log('Sheet Name:', worksheet.name);

        // Get headers from row 1
        const headers = worksheet.getRow(1).values;
        console.log('Headers:', headers);

        // Peek at first few rows
        console.log('\nFirst 3 rows of data:');
        for (let i = 2; i <= 4; i++) {
            console.log(`Row ${i}:`, worksheet.getRow(i).values);
        }

    } catch (error) {
        console.error('Error reading file:', error);
    }
}

inspectExcel();
