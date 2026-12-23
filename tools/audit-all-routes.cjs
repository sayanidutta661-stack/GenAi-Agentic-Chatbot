const fs = require('fs');
const path = require('path');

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

  const headers = parseLine(lines[0]).map(h => h.replace(/^"|"$/g, ''));
  return lines.slice(1).map(l => {
    const row = parseLine(l).map(c => c.replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

const publicRoutesCSV = path.join(ROOT, 'docs/m0/manifests/public-routes.csv');
const staticRoutes = parseCSV(fs.readFileSync(publicRoutesCSV, 'utf8'));
const unmappedIds = ['PUB-007', 'PUB-012', 'PUB-013', 'PUB-014', 'PUB-015', 'PUB-016', 'PUB-017', 'PUB-020', 'PUB-021', 'PUB-023', 'PUB-035', 'PUB-036', 'PUB-037', 'PUB-041'];

console.log('--- 14 UNMAPPED ROUTES DETAILS ---');
staticRoutes.filter(r => unmappedIds.includes(r.id)).forEach(r => {
  console.log(`${r.id} | ${r.route} | ${r.page_title}`);
});
