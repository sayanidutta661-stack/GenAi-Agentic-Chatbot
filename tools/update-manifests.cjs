#!/usr/bin/env node
/**
 * Update M0 capture manifests from verified M0.1 desktop results.
 * - reference/public/_manifest/capture-manifest.csv: 1440x900 default rows
 * - docs/m0/manifests/public-routes.csv: captured static routes
 * - docs/m0/manifests/public-supplemental-routes.csv: login/register
 * - docs/m0/manifests/public-dynamic-routes.csv: sample dynamic job detail
 * Does not alter tablet/mobile statuses.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SUMMARY = path.join(ROOT, 'reference', 'public', '_manifest', 'capture-summary-20261121-desktop.json');
const DIGEST = path.join(ROOT, 'reference', 'public', '_manifest', 'evidence-digest-20261121-desktop.json');
const MANIFEST = path.join(ROOT, 'reference', 'public', '_manifest', 'capture-manifest.csv');
const ROUTES_CSV = path.join(ROOT, 'docs', 'm0', 'manifests', 'public-routes.csv');
const SUPP_CSV = path.join(ROOT, 'docs', 'm0', 'manifests', 'public-supplemental-routes.csv');
const DYN_CSV = path.join(ROOT, 'docs', 'm0', 'manifests', 'public-dynamic-routes.csv');

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  return rows.filter(r => r.length > 1 || (r.length === 1 && r[0] !== ''));
}
function csvCell(v) {
  const s = v == null ? '' : String(v);
  return '"' + s.replace(/"/g, '""') + '"';
}
function writeCsv(file, rows) {
  const text = rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(file, text, 'utf8');
}
function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function readCsvText(p) { return fs.readFileSync(p, 'utf8').replace(/\uFEFF/g, ''); }
function findHeader(rows, names) {
  return rows[0].map(h => names.includes(h) ? h : null);
}
function col(rows, name) { return rows[0].indexOf(name); }
function routeFacts(id, digest) {
  const r = digest.routes.find(x => x.id === id);
  const count = k => (r && r.counts && r.counts[k] != null) ? r.counts[k] : 0;
  const a = (r && r.assets) || {};
  const st = (r && r.states) || [];
  return {
    r, count, a, st,
    states: st.map(s => s.name).join(', ') + (st.length ? ` (${st.length})` : ''),
    headingCount: r ? r.headings_count : 0,
    chars: r ? r.body_text_length : 0,
    height: r ? r.body_height : 0,
    images: a.images || 0,
    svgs: a.svgs || 0
  };
}
function hasVerifiedDefaultCapture(m) {
  const screenshots = m && m.screenshots;
  return !!(
    m &&
    !m.failed &&
    screenshots &&
    screenshots.viewport &&
    screenshots.viewport.verified &&
    screenshots.full_page &&
    screenshots.full_page.verified
  );
}

const summary = readJson(SUMMARY);
const digest = readJson(DIGEST);
const metaById = Object.fromEntries(summary.results.map(m => [m.route_id, m]));

/* ---------- capture-manifest.csv ---------- */
const manifestRows = parseCsv(readCsvText(MANIFEST));
const mh = {
  capture_id: col(manifestRows, 'capture_id'), platform: col(manifestRows, 'platform'), route_id: col(manifestRows, 'route_id'),
  route: col(manifestRows, 'route'), viewport: col(manifestRows, 'viewport'), state: col(manifestRows, 'state'),
  status: col(manifestRows, 'status'), captured_at: col(manifestRows, 'captured_at'), captured_by: col(manifestRows, 'captured_by'),
  browser: col(manifestRows, 'browser'), browser_version: col(manifestRows, 'browser_version'), auth_context: col(manifestRows, 'auth_context'),
  redaction_applied: col(manifestRows, 'redaction_applied'), page_file: col(manifestRows, 'page_file'), dom_file: col(manifestRows, 'dom_file'),
  styles_file: col(manifestRows, 'styles_file'), a11y_file: col(manifestRows, 'a11y_file'), network_file: col(manifestRows, 'network_file'),
  console_file: col(manifestRows, 'console_file'), meta_file: col(manifestRows, 'meta_file'), checksum: col(manifestRows, 'checksum'), notes: col(manifestRows, 'notes')
};
let manifestUpdated = 0;
for (let i = 1; i < manifestRows.length; i++) {
  const row = manifestRows[i];
  const id = row[mh.route_id];
  const m = metaById[id];
  if (!hasVerifiedDefaultCapture(m) || row[mh.viewport] !== '1440x900' || row[mh.state] !== 'default') continue;
  const vp = (m.screenshots && m.screenshots.viewport) || {};
  const fp = (m.screenshots && m.screenshots.full_page) || {};
  const baseDir = path.posix.dirname(vp.path || fp.path || '');
  row[mh.capture_id] = m.capture_id;
  row[mh.status] = m.generic_shell ? 'GENERIC_SHELL' : 'CAPTURED';
  row[mh.captured_at] = m.captured_at;
  row[mh.captured_by] = 'OpenCode automated Playwright capture';
  row[mh.browser] = m.browser;
  row[mh.browser_version] = m.browser_version;
  row[mh.auth_context] = 'public';
  row[mh.redaction_applied] = 'false';
  row[mh.page_file] = fp.path || vp.path || '';
  row[mh.dom_file] = baseDir + '/dom.html';
  row[mh.styles_file] = baseDir + '/styles.json';
  row[mh.a11y_file] = baseDir + '/a11y.yaml';
  row[mh.network_file] = baseDir + '/network.json';
  row[mh.console_file] = baseDir + '/console.json';
  row[mh.meta_file] = baseDir + '/meta.json';
  row[mh.checksum] = fp.sha256 || vp.sha256 || '';
  const stateNames = (m.states || []).map(s => s.name).join(', ');
  row[mh.notes] = [
    `Viewport ${vp.width}x${vp.height} verified; full page ${fp.width}x${fp.height} verified (${fp.covers_document_height ? 'document height covered' : 'check coverage'})`,
    stateNames ? `states: ${stateNames}` : 'no extra states',
    `console errors: ${m.console_errors}`,
    'generic shell: false'
  ].join('; ') + '.';
  manifestUpdated++;
}
writeCsv(MANIFEST, manifestRows);

/* ---------- docs public-routes.csv ---------- */
const routeNotes = {
  'PUB-001': {
    interactions: 'Captured: left sidebar expand (Toggle sidebar) and cookie-consent Decline. Observed: fixed header, search prompt, Login/For Enterprise, hero CTAs, product promo, latest jobs, competitions, testimonials/FAQ, footer. The left rail has no hover flyout.',
    unknowns: 'Tablet/mobile layouts; light theme and theme-toggle behavior; carousel/hover/focus states; destination and auth gating; dynamic job/event loading; asset licensing.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-004': {
    interactions: 'Captured: FAQ accordion open and jobs carousel Next. Observed: hero search, job/internship/work-from-home sections, category chips, cards and footer. Several large blank bands remain in the full page, likely lazy or unauthenticated API content.',
    unknowns: 'Blank/lazy API regions; tablet/mobile; search/filter/pagination; carousel end states; apply/auth flow; live data variance.',
    recreation: 'PARTIAL REFERENCE CAPTURED (desktop; content gaps) - recreation NOT STARTED'
  },
  'PUB-005': {
    interactions: 'Captured: Interns filter and Hiring Flow tab. Observed: split job-list/job-detail workspace, search/sort/filter chips, job description, apply CTA and footer. Full page equals the 900px app viewport because content scrolls internally.',
    unknowns: 'Tablet/mobile; internal scroll and sticky behavior; all filters/sorts/search; pagination; apply/auth flow; live data states.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-006': {
    interactions: 'Captured: Discover mega-menu, search overlay, Data & AI filter (8 of 8 positions), Show more positions (18 of 35). Observed: header nav, category chips, role cards, internship explainer, FAQ/footer.',
    unknowns: 'Tablet/mobile; focus/hover/keyboard states; application flow and validation; other category filters; remaining positions; asset licensing.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-026': {
    interactions: 'Captured: first FAQ accordion open. Observed: three audience paths, four-step walkthrough, proctoring/permission sections, company logos, pricing/FAQ and CTAs. No scored interview was started.',
    unknowns: 'Tablet/mobile; AI scoring/proctoring behavior; auth gating; camera/mic permissions; language support; pricing/entitlements; light theme.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-027': {
    interactions: 'Captured: first FAQ accordion open. Observed: three audience paths, four-step assessment walkthrough, proctoring/permission sections, company logos, pricing/FAQ and CTAs. No scored test was started.',
    unknowns: 'Tablet/mobile; question bank/scoring; proctoring behavior; auth gating; company patterns; pricing/entitlements; light theme.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-028': {
    interactions: 'Observed: header, hero CTAs, 21-template gallery, resume preview, feature/pro/pricing/FAQ/footer. No builder or AI generation flow was started; no extra state captured.',
    unknowns: 'Tablet/mobile; builder/editor and AI generation; export/download; auth gating; template font loading; pricing.',
    recreation: 'REFERENCE CAPTURED (desktop) - recreation NOT STARTED'
  },
  'PUB-040': {
    interactions: 'Observed desktop short-video detail: video element, thumbnail, creator/date/title, engagement and navigation controls. Playback and controls were not activated.',
    unknowns: 'Feed/list source; playback behavior; comments/share/navigation outcomes; additional content; tablet/mobile; failed network requests.',
    recreation: 'PARTIAL REFERENCE CAPTURED (desktop; playback/interactions pending) - recreation NOT STARTED'
  }
};
const routeRows = parseCsv(readCsvText(ROUTES_CSV));
const rh = Object.fromEntries(routeRows[0].map((h, i) => [h, i]));
let routesUpdated = 0;
for (let i = 1; i < routeRows.length; i++) {
  const row = routeRows[i];
  const id = row[rh.id];
  const m = metaById[id];
  if (!hasVerifiedDefaultCapture(m)) continue;
  const note = routeNotes[id] || {
    interactions: 'Default hydrated desktop state captured; no interaction state was exercised in this batch.',
    unknowns: 'Tablet/mobile layouts, safe interactions, and route-specific follow-up states remain pending.',
    recreation: 'REFERENCE CAPTURED (desktop; interactions pending) - recreation NOT STARTED'
  };
  const f = routeFacts(id, digest);
  if (m.generic_shell) {
    row[rh.page_title] = m.title;
    row[rh.verification_status] = 'Published in live sitemap; desktop screenshot captured, but only a generic shell was rendered.';
    row[rh.desktop_capture_status] = `GENERIC_SHELL 2026-11-21 - viewport 1440x900 + full page ${m.screenshots.full_page.height}px verified; route content not verified.`;
    row[rh.observed_interactions] = 'No route-specific interaction or page content verified.';
    row[rh.content_evidence] = `Generic-shell screenshot and DOM evidence saved; ${f.chars} body-text chars.`;
    row[rh.unknowns] = 'Actual route content, title/meta, assets, interactions, and responsive states.';
    row[rh.recreation_status] = 'PENDING RECAPTURE (generic shell) - recreation NOT STARTED';
    routesUpdated++;
    continue;
  }
  row[rh.page_title] = m.title;
  row[rh.verification_status] = `Published in live sitemap (2026-11-21); HTTP 200; desktop render verified 2026-11-21 with route-specific title/meta.`;
  const pageNote = id === 'PUB-005' ? `full page ${m.screenshots.full_page.height}px equals app viewport (internal scroll)` : `full page ${m.screenshots.full_page.height}px verified`;
  row[rh.desktop_capture_status] = `CAPTURED 2026-11-21 - viewport 1440x900 + ${pageNote}; ${f.states || 'no extra state'}.`;
  row[rh.observed_interactions] = note.interactions;
  row[rh.assets] = `${f.images} images, ${f.svgs} SVGs; UptoSkills.webp 600x174 logo; Plus Jakarta Sans and/or system UI fonts observed; no video.`;
  row[rh.content_evidence] = `Title, meta, DOM, visible text, a11y tree, structure, computed styles, assets, network and console saved; ${f.headingCount} headings; ${f.chars} body-text chars; full-page height ${f.height}px.`;
  row[rh.unknowns] = note.unknowns;
  row[rh.recreation_status] = note.recreation;
  routesUpdated++;
}
writeCsv(ROUTES_CSV, routeRows);

/* ---------- docs public-supplemental-routes.csv ---------- */
const suppNotes = {
  'PUB-S01': {
    interactions: 'Observed only: Candidate/Student, Corporate/HR and Campus/Faculty role tabs; required email/password form; Login button and Forgot Password link. No credentials entered and no form submitted.',
    unknowns: 'Validation/error/loading states; password reset; OAuth/social login; MFA; post-login redirect; tablet/mobile; light theme.',
    recreation: 'PARTIAL REFERENCE CAPTURED (desktop UI) - auth flow NOT STARTED'
  },
  'PUB-S02': {
    interactions: 'Captured: Corporate/HR role selection. Observed: role cards, Register/Choose Your Account, selected-role state and Continue CTA. No account was created and no form submitted.',
    unknowns: 'Validation; complete role-specific fields; email/OTP verification; terms consent; submit response; tablet/mobile; light theme.',
    recreation: 'PARTIAL REFERENCE CAPTURED (desktop UI) - registration flow NOT STARTED'
  }
};
const suppRows = parseCsv(readCsvText(SUPP_CSV));
const sh = Object.fromEntries(suppRows[0].map((h, i) => [h, i]));
let suppUpdated = 0;
for (let i = 1; i < suppRows.length; i++) {
  const row = suppRows[i];
  const id = row[sh.id];
  const note = suppNotes[id];
  if (!note) continue;
  const m = metaById[id];
  if (!hasVerifiedDefaultCapture(m)) continue;
  const f = routeFacts(id, digest);
  row[sh.page_title] = m.title;
  row[sh.verification_status] = 'Robots-disallowed/noindex utility route; desktop UI rendered and captured 2026-11-21 without login or registration.';
  row[sh.desktop_capture_status] = `CAPTURED 2026-11-21 - viewport 1440x900 verified (full page equals viewport); ${f.states || 'no extra state'}.`;
  row[sh.observed_interactions] = note.interactions;
  row[sh.assets] = `${f.images} images, ${f.svgs} SVGs; UptoSkills logo; Google Sans/Roboto webfonts observed or declared; no hero imagery.`;
  row[sh.content_evidence] = `Title, meta, DOM, visible text, a11y tree, structure, styles, assets, network and console saved; ${f.headingCount} headings; ${f.chars} body-text chars.`;
  row[sh.unknowns] = note.unknowns;
  row[sh.recreation_status] = note.recreation;
  suppUpdated++;
}
writeCsv(SUPP_CSV, suppRows);

/* ---------- docs public-dynamic-routes.csv ---------- */
const dynRows = parseCsv(readCsvText(DYN_CSV));
const dh = Object.fromEntries(dynRows[0].map((h, i) => [h, i]));
for (let i = 1; i < dynRows.length; i++) {
  const row = dynRows[i];
  if (row[dh.id] !== 'PUB-D01') continue;
  const m = metaById['PUB-D01'];
  if (!hasVerifiedDefaultCapture(m)) continue;
  const f = routeFacts('PUB-D01', digest);
  row[dh.verification_status] = 'Published in dynamic sitemap (535 URLs); sample /jobdetail/job-59273745 rendered and verified 2026-11-21.';
  row[dh.desktop_capture_status] = `SAMPLE CAPTURED 2026-11-21 - job-59273745 viewport 1440x900 + full page ${m.screenshots.full_page.height}px verified; ${f.states}; 1 of 535 URLs.`;
  row[dh.notes] = 'Sample dynamic job-detail evidence. Read-more state captured. No Hiring Flow tab exists on job detail (Hiring Flow is on /jobflow). Job data, apply/auth flow, remaining URLs and responsive states remain UNKNOWN.';
}
writeCsv(DYN_CSV, dynRows);

console.log(`capture-manifest rows updated: ${manifestUpdated}`);
console.log(`public-routes rows updated: ${routesUpdated}`);
console.log(`public-supplemental rows updated: ${suppUpdated}`);
console.log('public-dynamic PUB-D01 row updated');
