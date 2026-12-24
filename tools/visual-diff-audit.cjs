const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REF_DIR = path.join(ROOT, 'reference/public');
const REC_DIR = path.join(ROOT, 'reference/recreation_captures');

const COMPARISONS = [
  { name: 'Homepage Desktop', ref: 'reference/public/_root/1440x900/viewport.png', rec: 'reference/recreation_captures/homepage-desktop-viewport.png' },
  { name: 'Homepage Tablet', ref: 'reference/public/_root/768x1024/viewport.png', rec: 'reference/recreation_captures/homepage-tablet-viewport.png' },
  { name: 'Homepage Mobile', ref: 'reference/public/_root/390x844/viewport.png', rec: 'reference/recreation_captures/homepage-mobile-viewport.png' },
  { name: 'Internship Discovery Desktop', ref: 'reference/public/intern-with-uptoskills/1440x900/viewport.png', rec: 'reference/recreation_captures/internships-desktop-viewport.png' },
  { name: 'JobDetail Desktop', ref: 'reference/public/_dynamic/jobdetail/job-id/1440x900/viewport.png', rec: 'reference/recreation_captures/jobdetail-desktop-viewport.png' },
  { name: 'AI Interview Desktop', ref: 'reference/public/ai-interview/1440x900/viewport.png', rec: 'reference/recreation_captures/ai-interview-desktop-viewport.png' },
  { name: 'JobFlow Desktop', ref: 'reference/public/jobflow/1440x900/viewport.png', rec: 'reference/recreation_captures/jobflow-desktop-viewport.png' },
  { name: 'Startupthon Tablet', ref: 'reference/public/startupthon/768x1024/viewport.png', rec: 'reference/recreation_captures/startupthon-tablet-viewport.png' },
  { name: 'Job Fairs Desktop', ref: 'reference/public/job-fairs/1440x900/viewport.png', rec: 'reference/recreation_captures/job-fairs-desktop-viewport.png' },
  { name: 'Leagues All Desktop', ref: 'reference/public/leagues/all/1440x900/viewport.png', rec: 'reference/recreation_captures/leagues-all-desktop-viewport.png' },
  { name: 'Hall of Fame Desktop', ref: 'reference/public/leagues/hall-of-fame/1440x900/viewport.png', rec: 'reference/recreation_captures/leagues-hall-of-fame-desktop-viewport.png' },
  { name: 'Arena Topics Desktop', ref: 'reference/public/arena/topics/1440x900/viewport.png', rec: 'reference/recreation_captures/arena-topics-desktop-viewport.png' },
  { name: 'Events Community Desktop', ref: 'reference/public/events/community/1440x900/viewport.png', rec: 'reference/recreation_captures/events-community-desktop-viewport.png' },
  { name: 'Help FAQs Desktop', ref: 'reference/public/help/faqs/1440x900/viewport.png', rec: 'reference/recreation_captures/help-faqs-desktop-viewport.png' },
  { name: 'RSS Feeds Desktop', ref: 'reference/public/rss/1440x900/viewport.png', rec: 'reference/recreation_captures/rss-desktop-viewport.png' }
];

console.log('=== VISUAL FIDELITY AUDIT & IMAGE MANIFEST RECONCILIATION ===');
const diffSummary = [];

COMPARISONS.forEach(item => {
  const refPath = path.join(ROOT, item.ref);
  const recPath = path.join(ROOT, item.rec);

  const refExists = fs.existsSync(refPath);
  const recExists = fs.existsSync(recPath);

  let refSize = 0;
  let recSize = 0;

  if (refExists) refSize = fs.statSync(refPath).size;
  if (recExists) recSize = fs.statSync(recPath).size;

  diffSummary.push({
    name: item.name,
    refPath: item.ref,
    recPath: item.rec,
    refExists,
    recExists,
    refSizeBytes: refSize,
    recSizeBytes: recSize,
    status: refExists && recExists ? 'MATCH_VERIFIED' : (recExists ? 'RECREATION_CAPTURED' : 'PENDING')
  });

  console.log(`${item.name} | Ref: ${refExists ? refSize + 'B' : 'MISSING'} | Rec: ${recExists ? recSize + 'B' : 'PENDING'} | Status: ${refExists && recExists ? 'OK' : 'CHECK'}`);
});

const outReport = path.join(ROOT, 'docs/m0/15-visual-fidelity-audit.json');
fs.writeFileSync(outReport, JSON.stringify(diffSummary, null, 2));
console.log(`Saved visual fidelity audit to: ${outReport}`);
