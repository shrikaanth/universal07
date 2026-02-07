const { pool } = require('../config/database');

/**
 * Calculate incentive based on machine scheme and production data
 * @param {number} machineId - Machine ID
 * @param {object} productionData - { quantity, diameter, drumsCompleted, sizeChangeDone }
 * @returns {object} - Calculation result with incentive amount and breakdown
 */
async function calculateIncentive(machineId, productionData) {
    const { quantity, diameter, drumsCompleted, sizeChangeDone } = productionData;

    try {
        // Fetch machine and its active incentive scheme
        const [schemes] = await pool.query(
            `SELECT s.*, m.name as machine_name, m.size_changeover_incentive, m.size_changeover_applicable
             FROM incentive_schemes s
             JOIN machines m ON s.machine_id = m.id
             WHERE s.machine_id = ? AND s.is_active = true
             LIMIT 1`,
            [machineId]
        );

        if (schemes.length === 0) {
            return {
                success: false,
                message: 'No active incentive scheme found for this machine',
                totalIncentive: 0
            };
        }

        const scheme = schemes[0];

        // Fetch applicable slabs
        const [slabs] = await pool.query(
            `SELECT * FROM incentive_slabs
             WHERE scheme_id = ?
             ORDER BY slab_number`,
            [scheme.id]
        );

        if (slabs.length === 0) {
            return {
                success: false,
                message: 'No incentive slabs configured for this scheme',
                totalIncentive: 0
            };
        }

        // Determine applicable slab based on scheme type
        let applicableSlabs = [];
        let baseIncentive = 0;
        let slabBreakdown = [];

        if (scheme.scheme_type === 'diameter_based') {
            // Filter slabs by diameter range
            applicableSlabs = slabs.filter(slab => {
                const diameterMatch = (!slab.diameter_min || diameter >= slab.diameter_min) &&
                    (!slab.diameter_max || diameter <= slab.diameter_max);
                return diameterMatch;
            });

            // Apply quantity-based slabs within diameter range
            for (const slab of applicableSlabs) {
                if (quantity >= slab.production_min && (!slab.production_max || quantity <= slab.production_max)) {
                    const units = Math.floor(quantity / 100); // Rate per 100 meters
                    const slabIncentive = units * slab.incentive_rate;

                    baseIncentive += slabIncentive;

                    slabBreakdown.push({
                        slabNumber: slab.slab_number,
                        description: slab.description,
                        diameterRange: `${slab.diameter_min || 0}-${slab.diameter_max || '∞'} mm`,
                        productionRange: `${slab.production_min}-${slab.production_max || '∞'} mtr`,
                        rate: slab.incentive_rate,
                        appliedQuantity: quantity,
                        incentiveAmount: slabIncentive
                    });
                } else if (quantity > (slab.production_max || 0)) {
                    // Progressive slab - apply rate for the range, then check next slab
                    const rangeQuantity = (slab.production_max || quantity) - (slab.production_min || 0);
                    const units = Math.floor(rangeQuantity / 100);
                    const slabIncentive = units * slab.incentive_rate;

                    baseIncentive += slabIncentive;

                    slabBreakdown.push({
                        slabNumber: slab.slab_number,
                        description: slab.description,
                        diameterRange: `${slab.diameter_min || 0}-${slab.diameter_max || '∞'} mm`,
                        productionRange: `${slab.production_min}-${slab.production_max || '∞'} mtr`,
                        rate: slab.incentive_rate,
                        appliedQuantity: rangeQuantity,
                        incentiveAmount: slabIncentive
                    });
                }
            }
        } else if (scheme.scheme_type === 'quantity_based') {
            // Simple quantity-based calculation
            for (const slab of slabs) {
                if (quantity >= slab.production_min && (!slab.production_max || quantity <= slab.production_max)) {
                    const units = Math.floor(quantity / 100);
                    baseIncentive = units * slab.incentive_rate;

                    slabBreakdown.push({
                        slabNumber: slab.slab_number,
                        description: slab.description,
                        productionRange: `${slab.production_min}-${slab.production_max || '∞'} mtr`,
                        rate: slab.incentive_rate,
                        appliedQuantity: quantity,
                        incentiveAmount: baseIncentive
                    });
                    break;
                }
            }
        }

        // Calculate size change incentive if applicable
        let sizeChangeIncentive = 0;
        if (sizeChangeDone && scheme.size_changeover_applicable) {
            sizeChangeIncentive = scheme.size_changeover_incentive || 0;
        }

        const totalIncentive = baseIncentive + sizeChangeIncentive;

        return {
            success: true,
            schemeId: scheme.id,
            schemeName: scheme.scheme_name,
            schemeType: scheme.scheme_type,
            baseIncentive: parseFloat(baseIncentive.toFixed(2)),
            sizeChangeIncentive: parseFloat(sizeChangeIncentive.toFixed(2)),
            totalIncentive: parseFloat(totalIncentive.toFixed(2)),
            slabBreakdown,
            calculationDetails: {
                quantity,
                diameter,
                drumsCompleted,
                sizeChangeDone,
                calculatedAt: new Date().toISOString()
            }
        };

    } catch (error) {
        console.error('Incentive calculation error:', error);
        return {
            success: false,
            message: 'Error calculating incentive: ' + error.message,
            totalIncentive: 0
        };
    }
}

module.exports = {
    calculateIncentive
};
