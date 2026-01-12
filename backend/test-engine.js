try {
    const engine = require('./services/incentiveCalculationEngine.js');
    console.log('Require successful:', engine);
} catch (e) {
    console.error('Require failed:', e);
}
