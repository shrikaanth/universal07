const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'final_scheme_data.json');
const OUTPUT_FILE = path.join(__dirname, 'final_scheme_data_fixed.json');

function cleanData() {
    console.log('Reading data...');
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    let removedCount = 0;

    data.forEach(machine => {
        machine.schemes.forEach(scheme => {
            scheme.variants.forEach(variant => {
                const slabs = variant.slabs;
                if (!slabs || slabs.length === 0) return;

                // Check First Slab
                const s1 = slabs[0];
                const isSuspicious = (
                    (s1.rate > 1000 && s1.unit === 'Rs_per_mtr') ||
                    (s1.to < 200 && s1.to > 0) ||
                    (variant.params && variant.params.max_dia && s1.to === variant.params.max_dia)
                );

                if (isSuspicious) {
                    console.log(`[${machine.name}] Removing Suspicious Slab 1 for ${variant.name}: Range ${s1.from}-${s1.to}, Rate ${s1.rate}`);
                    variant.slabs.shift(); // Remove first slab
                    removedCount++;
                }

                // Also check if any remaining slabs have weird rates
                // Sometimes the "Target" is also parsed as a slab
                if (variant.slabs.length > 0) {
                    const s2 = variant.slabs[0];
                    // If rate is still huge?
                    if (s2.rate > 5000 && s2.unit === 'Rs_per_mtr') {
                        console.log(`[${machine.name}] WARNING: Slab 1 (previously 2) also looks huge: ${s2.rate}`);
                    }
                }
            });
        });
    });

    console.log(`Result: Removed ${removedCount} invalid slabs.`);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2));
    console.log(`Saved fixed data to ${OUTPUT_FILE}`);
}

cleanData();
