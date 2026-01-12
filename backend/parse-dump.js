const fs = require('fs');
const path = require('path');

const rawFile = path.join(__dirname, 'user_dump.txt');
const raw = fs.readFileSync(rawFile, 'utf8');

const lines = raw.split('\n');
const result = [];
let currentMachine = null;
let currentCategory = null;

// Regex patterns
const machineRegex = /^Machine:\s+(.+)$/i;
const categoryRegex = /^Category:\s+(.+)$/i;

// Helper to parse variant name to params
function parseParams(name) {
    const p = {};
    const n = name.toLowerCase();

    // "15.1 to 25"
    const rangeMatch = n.match(/([\d\.]+)\s*to\s*([\d\.]+)/);
    if (rangeMatch) {
        p.min_dia = parseFloat(rangeMatch[1]);
        p.max_dia = parseFloat(rangeMatch[2]);
        return p;
    }

    // "Up to 15"
    if (n.includes('up to')) {
        const m = n.match(/[\d\.]+/);
        if (m) p.max_dia = parseFloat(m[0]);
        return p;
    }

    // "50.1 and above"
    if (n.includes('above')) {
        const m = n.match(/[\d\.]+/);
        if (m) p.min_dia = parseFloat(m[0]);
        return p;
    }

    // "Cable 150 sq.mm"
    const sizeMatch = n.match(/cable\s*([\d\.]+)/);
    if (sizeMatch) {
        p.min_dia = parseFloat(sizeMatch[1]);
        p.max_dia = parseFloat(sizeMatch[1]);
        return p;
    }

    return p;
}

lines.forEach((line, index) => {
    line = line.trim();
    if (!line) return;

    const machineMatch = line.match(machineRegex);
    if (machineMatch) {
        currentMachine = {
            name: machineMatch[1].trim(),
            schemes: []
        };
        result.push(currentMachine);
        currentCategory = null;
        return;
    }

    const categoryMatch = line.match(categoryRegex);
    const sheetMatch = line.match(/^Sheet:\s+(.+)$/i);
    if (categoryMatch || sheetMatch) {
        if (!currentMachine) return;
        const catName = categoryMatch ? categoryMatch[1].trim() : sheetMatch[1].trim();

        // Check if category already exists
        let existingCat = currentMachine.schemes.find(c => c.name === catName);
        if (existingCat) {
            currentCategory = existingCat;
        } else {
            currentCategory = {
                name: catName,
                variants: []
            };
            currentMachine.schemes.push(currentCategory);
        }
        return;
    }

    if (!currentMachine || !currentCategory) return;

    // Variant Detection
    let variantName = "Standard";

    // "Cable Size..." header check - ignore
    if (line.match(/^Cable Size/i) || line.match(/^S\.?\s*No/i)) return;

    if (line.match(/^(Up to|Above|Cable)/i) || line.match(/^\d+(\.\d+)?\s+(to|and)\s+/)) {
        // "Up to 50" -> Variant "Up to 50"
        // "Cable 150 sq.mm" -> Variant "Cable 150 sq.mm"
        variantName = line.split(/\s\d{3,5}/)[0].trim(); // heuristics to stop before production number
    } else if (line.match(/^\d{3,4}\s+/)) {
        variantName = "Continued";
    }

    // Clean text typos
    let clean = line
        .replace(/13O01/g, '13001')
        .replace(/AN D/g, 'AND')
        .replace(/mrt/gi, 'mtr')
        .replace(/mts/gi, 'mtr')
        .replace(/iks/gi, 'Rs')
        .replace(/R4\./gi, 'Rs.')
        .replace(/àbove/gi, 'above')
        .replace(/abcve/gi, 'above')
        .replace(/Rs\.\s*/gi, 'Rs.')
        .replace(/Rs\s+/gi, 'Rs.')
        .replace(/Per 100\s*mtr/gi, '/100mtrs')
        .replace(/@\s*Rs/gi, ' Rs');

    // Slabs Parsing
    // Filter out "Cable Size..." repeats in the middle of text if not caught above
    if (clean.toLowerCase().includes('cable size') || clean.toLowerCase().includes('normal production')) return;

    const slabs = [];

    // Regex for Slabs
    // Supports:
    // "10000 TO 13000 mtr Rs.1.00"
    // "9001-9500@ Rs 2 /100mtrs"
    // "2000-2500 Rs 2" (Simple)

    // (Range) (Gap?) (mtr/@)? (Gap?) (Rs/Rate) (Gap?) (PerUnit?)
    // Capture groups: 1=Range, 2=Rate
    const slabMatches = clean.matchAll(/([\d\.]+(?:\s*(?:TO|-|and above)\s*[\d\.]+|and above))\s*(?:mtr|@)?\s*(?:Rs\.?)?\s*([\d\.]+)(?:\s*(?:\/100mtrs|Per 100 mtr))?/gi);

    for (const m of slabMatches) {
        let rangeStr = m[1].replace(/and above/i, '-null').replace(/TO/i, '-').replace(/\s+/g, '');
        let rate = parseFloat(m[2]);
        let unit = 'Rs_per_mtr';

        // Detect 100 mtr
        if (clean.includes('/100mtrs') || clean.includes('Per 100') || rate > 50 || m[0].includes('/100') || (rate > 10 && rate < 1000)) { // Heuristics
            // Checking global line or local match? 
            // m[0] is the full match string.
            if (m[0].toLowerCase().includes('100')) unit = 'Rs_per_100mtr';
        }

        let [from, to] = rangeStr.split('-');
        if (!to || to === 'null') to = 999999;

        if (rangeStr.toLowerCase().includes('null')) to = 999999; // Double check

        if (!isNaN(rate)) {
            // Basic validity check: 'from' should be a number
            if (isNaN(parseFloat(from))) continue;

            const newSlab = {
                from: parseFloat(from),
                to: parseFloat(to),
                rate: rate,
                unit: unit
            };

            // Deduplicate: Don't add if exactly same from/to/rate/unit existing IN THIS LINE matches
            const exists = slabs.some(s => s.from === newSlab.from && s.to === newSlab.to && s.rate === newSlab.rate);
            if (!exists) {
                slabs.push(newSlab);
            }
        }
    }

    if (slabs.length > 0) {
        if (currentCategory.variants.length > 0 && variantName === "Continued") {
            currentCategory.variants[currentCategory.variants.length - 1].slabs.push(...slabs);
        } else {
            currentCategory.variants.push({
                name: variantName,
                params: parseParams(variantName),
                slabs: slabs
            });
        }
    }
});

fs.writeFileSync(path.join(__dirname, 'final_scheme_data.json'), JSON.stringify(result, null, 2));
console.log('JSON written to final_scheme_data.json');
