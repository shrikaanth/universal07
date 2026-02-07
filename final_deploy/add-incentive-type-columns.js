/**
 * Migration Script: Add incentive_type and standard_shift_hours columns
 * to incentive_schemes table
 */
const { pool } = require('./config/database');

async function migrate() {
    console.log('=== Adding Incentive Type Columns ===\n');

    try {
        // Check if columns already exist
        const [columns] = await pool.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'incentive_schemes'
            AND COLUMN_NAME IN ('incentive_type', 'standard_shift_hours')
        `);

        const existingCols = columns.map(c => c.COLUMN_NAME);

        // Add incentive_type column if not exists
        if (!existingCols.includes('incentive_type')) {
            console.log('Adding incentive_type column...');
            await pool.query(`
                ALTER TABLE incentive_schemes 
                ADD COLUMN incentive_type ENUM('METER_BASED', 'TIME_ADJUSTED', 'HOURLY_ONLY') 
                DEFAULT 'METER_BASED' 
                AFTER calculation_mode
            `);
            console.log('✓ incentive_type column added');
        } else {
            console.log('✓ incentive_type column already exists');
        }

        // Add standard_shift_hours column if not exists
        if (!existingCols.includes('standard_shift_hours')) {
            console.log('Adding standard_shift_hours column...');
            await pool.query(`
                ALTER TABLE incentive_schemes 
                ADD COLUMN standard_shift_hours DECIMAL(4,2) DEFAULT 8.00 
                AFTER incentive_type
            `);
            console.log('✓ standard_shift_hours column added');
        } else {
            console.log('✓ standard_shift_hours column already exists');
        }

        console.log('\n=== Migration Complete ===');

        // Show current schema
        const [schemaInfo] = await pool.query(`
            DESCRIBE incentive_schemes
        `);
        console.log('\nCurrent incentive_schemes structure:');
        schemaInfo.forEach(col => {
            console.log(`  ${col.Field}: ${col.Type} ${col.Default ? `(default: ${col.Default})` : ''}`);
        });

    } catch (error) {
        console.error('Migration Error:', error.message);
    } finally {
        await pool.end();
    }
}

migrate();
