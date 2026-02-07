const { importSchemes } = require('./services/schemeImporter');
const path = require('path');
require('dotenv').config();

async function run() {
    try {
        const filePath = path.join(__dirname, '../Incentive Schemes/Incentive_Scheme-1.xlsx');
        console.log('Running Scheme Import from:', filePath);
        await importSchemes(filePath);
        console.log('Scheme Import Completed.');
        process.exit(0);
    } catch (e) {
        console.error('Import Failed:', e);
        process.exit(1);
    }
}

run();
