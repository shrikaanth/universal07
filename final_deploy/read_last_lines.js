const fs = require('fs');
const content = fs.readFileSync('services/incentiveCalculationEngine.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(-5).join('\n'));
