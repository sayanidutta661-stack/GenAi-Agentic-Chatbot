const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const parseLine = line => {
    const res = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        inQ = !inQ;
      } else if (c === ',' && !inQ) {
        res.push(cur.trim());
        cur = '';
      } else {
        cur += c;
      }
    }
    res.push(cur.trim());
    return res;
  };

  const rawHeaders = parseLine(lines[0]);
  const headers = rawHeaders.map(h => h.replace(/^"|"$/g, ''));
  return lines.slice(1).map(l => {
    const row = parseLine(l).map(c => c.replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function verifyLog(csvRelPath) {
  const fullPath = path.join(ROOT, csvRelPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`CSV not found: ${csvRelPath}`);
    return;
  }
  const rows = parseCSV(fs.readFileSync(fullPath, 'utf8'));
  console.log(`Verifying ${csvRelPath}: ${rows.length} rows`);
  let missing = 0;
  let sizeMismatch = 0;
  let hashMismatch = 0;

  for (const r of rows) {
    if (!r.screenshot_path) continue;
    const file = path.join(ROOT, r.screenshot_path);
    if (!fs.existsSync(file)) {
      missing++;
      console.error(`  MISSING: ${r.screenshot_path}`);
      continue;
    }
    const stat = fs.statSync(file);
    if (r.bytes && Number(r.bytes) !== stat.size) {
      sizeMismatch++;
    }
    if (r.sha256) {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
      if (hash !== r.sha256) {
        hashMismatch++;
        console.error(`  HASH MISMATCH: ${r.screenshot_path}`);
      }
    }
  }

  console.log(`  Summary: Missing=${missing}, SizeMismatch=${sizeMismatch}, HashMismatch=${hashMismatch}`);
}

console.log('--- SCREENSHOT INTEGRITY VERIFICATION ---');
verifyLog('reference/public/_manifest/capture-log-20261121-desktop.csv');
verifyLog('reference/public/_manifest/capture-log-20261121-responsive.csv');
