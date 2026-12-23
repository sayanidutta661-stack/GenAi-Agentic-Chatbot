#!/usr/bin/env node
// Read-only public responsive screenshot capture. Does not authenticate or submit forms.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PLAYWRIGHT_PATH = process.env.PLAYWRIGHT_PATH || 'C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright';
const { chromium } = require(PLAYWRIGHT_PATH);
const BROWSER_EXECUTABLE_PATH = process.env.BROWSER_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://uptoskills.com';
const VIEWPORTS = [{ name: '768x1024', width: 768, height: 1024 }, { name: '390x844', width: 390, height: 844 }];
const DESKTOP = { name: '1440x900', width: 1440, height: 900 };
const BATCH = ['PUB-006', 'PUB-001', 'PUB-026', 'PUB-027', 'PUB-028', 'PUB-004', 'PUB-005', 'PUB-002', 'PUB-003', 'PUB-011'];
const MANIFEST = path.join(ROOT, 'reference/public/_manifest/capture-manifest.csv');
const LOG = path.join(ROOT, 'reference/public/_manifest/capture-log-20261121-responsive.csv');
const RUN_DATE = new Date().toISOString().slice(0, 10).replace(/-/g, '');

function parseCsv(text) {
  const rows = []; let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else field += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  return rows.filter(r => r.some(v => v !== ''));
}
const cell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
function writeCsv(file, rows) { fs.writeFileSync(file, rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n', 'utf8'); }
function readTable(file) { const rows = parseCsv(fs.readFileSync(file, 'utf8')); return { header: rows[0], rows: rows.slice(1) }; }
function objectRows(table) { return table.rows.map(values => Object.fromEntries(table.header.map((key, i) => [key, values[i] ?? '']))); }
function set(row, header, key, value) { row[header.indexOf(key)] = String(value ?? ''); }
function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); }
function writeJson(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8'); }
function sha(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function pngDimensions(file) {
  const b = fs.readFileSync(file);
  if (b.length < 24 || !b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw new Error(`Invalid PNG: ${file}`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), bytes: b.length, sha256: sha(file) };
}

const routeTables = [
  readTable(path.join(ROOT, 'docs/m0/manifests/public-routes.csv')),
  readTable(path.join(ROOT, 'docs/m0/manifests/public-supplemental-routes.csv')),
  readTable(path.join(ROOT, 'docs/m0/manifests/public-dynamic-routes.csv'))
];
const routeObjects = [
  ...routeTables.slice(0, 2).flatMap((table, tableIndex) => objectRows(table).map(r => ({ ...r, route_id: r.id, tableIndex }))),
  ...objectRows(routeTables[2]).filter(r => ['PUB-D01','PUB-D02','PUB-D03','PUB-D04','PUB-D05','PUB-D06','PUB-D07','PUB-D08'].includes(r.id)).map(r => ({
    ...r, route_id: r.id, tableIndex: 2, dynamic: true,
    ...({
      'PUB-D01': { route:'/jobdetail/job-59273745', dir:'_dynamic/jobdetail/job-id' },
      'PUB-D02': { route:'/events/92241495', dir:'_dynamic/events/event-id' },
      'PUB-D03': { route:'/leagues/105/view', dir:'_dynamic/leagues/league-id-view' },
      'PUB-D04': { route:'/help/category/17', dir:'_dynamic/help/category-id' },
      'PUB-D05': { route:'/blog/a-fresh-start-in-harare-inside-india-s-bold-new-squad-changes-for-the-zimbabwe-t20is', dir:'_dynamic/blog/blog-slug' },
      'PUB-D06': { route:'/blog-shorts/27660304', dir:'_dynamic/blog-shorts/blog-short-id' },
      'PUB-D07': { route:'/arena/count-pairs-with-equal-digit-sum', dir:'_dynamic/arena/problem-slug' },
      'PUB-D08': { route:'/arena/topics/recursion', dir:'_dynamic/arena/topics/topic-slug' }
    })[r.id]
  }))
];
const selectedBatch = process.argv.slice(2).length ? process.argv.slice(2) : BATCH;
const routes = selectedBatch.map(id => routeObjects.find(r => r.route_id === id)).filter(Boolean);
if (routes.length !== selectedBatch.length) throw new Error(`Could not resolve selected route IDs: ${selectedBatch.filter(id => !routeObjects.some(r => r.route_id === id)).join(', ')}`);
const activeViewports = selectedBatch.some(id => id.startsWith('PUB-D')) || selectedBatch.some(id => id.startsWith('PUB-S') && !['PUB-S01','PUB-S02'].includes(id)) ? [DESKTOP, ...VIEWPORTS] : VIEWPORTS;

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: BROWSER_EXECUTABLE_PATH });
  const cap = readTable(MANIFEST), capIdx = Object.fromEntries(cap.header.map((k, i) => [k, i]));
  const log = fs.existsSync(LOG) ? readTable(LOG) : null;
  const logHeader = log?.header || ['capture_id', 'route_id', 'route', 'url', 'state', 'status', 'title', 'body_text_length', 'generic_shell', 'screenshot_path', 'width', 'height', 'bytes', 'sha256', 'notes'];
  const logRows = log?.rows || [];
  let capturedRows = 0, failures = 0;
  try {
    for (const r of routes) {
      const route = r.route;
      const routeDir = route === '/' ? '_root' : route.replace(/^\//, '');
      for (const vp of activeViewports) {
        const target = cap.rows.find(row => row[capIdx.route_id] === r.route_id && row[capIdx.viewport] === vp.name && row[capIdx.state] === 'default');
        if (!target && r.tableIndex !== 2) { console.log(`SKIP missing manifest row ${r.route_id} ${vp.name}`); failures++; continue; }
        const folder = path.join(ROOT, 'reference/public', r.dir || routeDir, vp.name);
        ensureDir(folder);
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, locale: 'en-IN', timezoneId: 'Asia/Kolkata' });
        const page = await ctx.newPage();
        const consoleMessages = [], failedRequests = [], badResponses = [];
        page.on('console', msg => { if (msg.type() === 'error' || msg.type() === 'warning') consoleMessages.push({ type: msg.type(), text: msg.text() }); });
        page.on('requestfailed', req => failedRequests.push({ url: req.url(), error: req.failure()?.errorText || 'unknown' }));
        page.on('response', res => { if (res.status() >= 400) badResponses.push({ url: res.url(), status: res.status() }); });
        try {
          const response = await page.goto(BASE_URL + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
          await page.locator('body').waitFor({ state: 'visible', timeout: 15000 });
          await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; const step = Math.max(450, innerHeight * 0.7); for (let y=0; y<document.documentElement.scrollHeight; y+=step) { scrollTo(0,y); await new Promise(r=>setTimeout(r,70)); } scrollTo(0,0); });
          await page.waitForTimeout(500);
          const bodyText = await page.locator('body').innerText().catch(() => '');
          const title = await page.title();
          const routeProbe = await page.evaluate(() => ({
            finalUrl: location.href,
            finalPath: location.pathname.replace(/\/$/, '') || '/',
            heading: [...document.querySelectorAll('h1,h2')].map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 5),
            passwordInputs: document.querySelectorAll('input[type="password"]').length,
            loginText: /\b(sign in|log in|login to continue|please log in)\b/i.test(document.body?.innerText || ''),
            notFound: /\b(page not found|404|not found)\b/i.test(`${document.title} ${document.body?.innerText || ''}`)
          }));
          const expectedPath = new URL(BASE_URL + route).pathname.replace(/\/$/, '') || '/';
          const authBlocked = routeProbe.finalPath !== expectedPath || [401,403].includes(response?.status()) || (r.route_id !== 'PUB-S01' && r.route_id !== 'PUB-S02' && routeProbe.passwordInputs > 0 && routeProbe.loginText);
          const routeUnverified = authBlocked || routeProbe.notFound || (r.tableIndex === 1 && (bodyText.trim().length < 300 || routeProbe.heading.length === 0));
          if (routeUnverified) {
            const reason = authBlocked ? `Public request did not expose the requested route (HTTP ${response?.status() ?? 'unknown'}; final URL ${routeProbe.finalUrl})` : routeProbe.notFound ? 'Public route rendered a not-found page' : `Insufficient route-specific content in public response (${bodyText.trim().length} visible text chars)`;
            writeJson(path.join(folder, 'access-probe.json'), { route_id:r.route_id, requested_url:BASE_URL+route, viewport:vp, status:response?.status()??null, final_url:routeProbe.finalUrl, title, headings:routeProbe.heading, body_text_length:bodyText.trim().length, auth_context:'public; no login or interaction', result:'UNKNOWN', reason, checked_at:new Date().toISOString() });
            if (r.tableIndex === 1) {
              const supplementalRecord = routeTables[1].rows.find(row => row[routeTables[1].header.indexOf('id')] === r.route_id);
              if (supplementalRecord) set(supplementalRecord, routeTables[1].header, 'verification_status', `UNKNOWN; ${reason}; no access bypass attempted.`);
            }
            console.log(`UNKNOWN ${r.route_id} ${vp.name} | ${reason}`);
            continue;
          }
          const common = { capture_id: `${r.route_id}-${vp.name}-default-${RUN_DATE}-codex`, route_id: r.route_id, route, url: BASE_URL + route, captured_at: new Date().toISOString(), viewport: vp, status: response?.status() ?? null, title, body_text_length: bodyText.length, browser: `Chromium ${browser.version()}`, auth_context: 'public', redaction_applied: false };
          const viewportFile = path.join(folder, 'viewport.png'), pageFile = path.join(folder, 'page.png');
          await page.screenshot({ path: viewportFile, animations: 'disabled' });
          await page.screenshot({ path: pageFile, fullPage: true, animations: 'disabled' });
          const screenshots = { viewport: pngDimensions(viewportFile), full_page: pngDimensions(pageFile) };
          const titleData = await page.evaluate(() => {
            const txt = e => (e?.innerText || e?.textContent || '').replace(/\s+/g, ' ').trim();
            const visible = e => { const r=e.getBoundingClientRect(), c=getComputedStyle(e); return r.width>0 && r.height>0 && c.display!=='none' && c.visibility!=='hidden'; };
            const rect = e => { const r=e.getBoundingClientRect(); return { x:Math.round(r.x), y:Math.round(r.y), width:Math.round(r.width), height:Math.round(r.height) }; };
            const style = e => { const c=getComputedStyle(e); return { fontFamily:c.fontFamily, fontSize:c.fontSize, fontWeight:c.fontWeight, lineHeight:c.lineHeight, color:c.color, backgroundColor:c.backgroundColor, borderRadius:c.borderRadius, boxShadow:c.boxShadow, padding:c.padding, margin:c.margin, gap:c.gap, maxWidth:c.maxWidth, display:c.display }; };
            const headings=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible).map(e=>({tag:e.tagName.toLowerCase(),text:txt(e),rect:rect(e),style:style(e)}));
            const links=[...document.querySelectorAll('a')].filter(visible).map(e=>({text:txt(e).slice(0,240),href:e.href}));
            const buttons=[...document.querySelectorAll('button')].filter(visible).map(e=>({text:txt(e).slice(0,240),ariaLabel:e.getAttribute('aria-label'),disabled:e.disabled}));
            const videos=[...document.querySelectorAll('video')].map(e=>({src:e.currentSrc||e.src||'',poster:e.poster||'',width:e.videoWidth,height:e.videoHeight,readyState:e.readyState,paused:e.paused}));
            return { title:document.title, description:document.querySelector('meta[name="description"]')?.content||'', headings, links, buttons,
              media:{ videos, audio:document.querySelectorAll('audio').length, iframes:document.querySelectorAll('iframe').length },
              viewport:{width:innerWidth,height:innerHeight}, document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bodyWidth:document.body.scrollWidth,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1},
              bodyStyle:style(document.body), firstH1:document.querySelector('h1')?style(document.querySelector('h1')):null, firstHeader:document.querySelector('header')?{rect:rect(document.querySelector('header')),style:style(document.querySelector('header'))}:null };
          });
          fs.writeFileSync(path.join(folder, 'page.txt'), bodyText, 'utf8');
          fs.writeFileSync(path.join(folder, 'dom.html'), await page.content(), 'utf8');
          writeJson(path.join(folder, 'structure.json'), titleData);
          writeJson(path.join(folder, 'styles.json'), { viewport: titleData.viewport, document: titleData.document, body: titleData.bodyStyle, firstH1: titleData.firstH1, firstHeader: titleData.firstHeader, headings: titleData.headings });
          fs.writeFileSync(path.join(folder, 'a11y.yaml'), (await page.locator('body').ariaSnapshot().catch(() => '')) + '\n', 'utf8');
          writeJson(path.join(folder, 'console.json'), consoleMessages);
          writeJson(path.join(folder, 'network.json'), { failed_requests: failedRequests, error_responses: badResponses });
          const meta = { ...common, final_url: page.url(), screenshots, content: { headings: titleData.headings.length, links: titleData.links.length, buttons: titleData.buttons.length }, horizontal_overflow: titleData.document.horizontalOverflow, console_messages: consoleMessages.length, failed_requests: failedRequests.length, error_responses: badResponses.length };
          writeJson(path.join(folder, 'meta.json'), meta);
          const hasStructuredMedia = titleData.media.videos.length>0 || titleData.media.audio>0 || titleData.media.iframes>0;
          const verified = screenshots.viewport.width===vp.width && screenshots.viewport.height===vp.height && screenshots.full_page.width>=vp.width && screenshots.full_page.height>=vp.height && screenshots.viewport.bytes>10000 && screenshots.full_page.bytes>10000 && (bodyText.trim().length>300 || hasStructuredMedia);
          if (!verified) throw new Error(`Verification failed (body chars=${bodyText.trim().length}, viewport=${screenshots.viewport.width}x${screenshots.viewport.height}, full=${screenshots.full_page.width}x${screenshots.full_page.height})`);
          const captureId = common.capture_id;
          if (target) {
          set(target, cap.header, 'capture_id', captureId); set(target, cap.header, 'status', 'CAPTURED');
          set(target, cap.header, 'captured_at', common.captured_at); set(target, cap.header, 'captured_by', 'Codex automated Playwright capture');
          set(target, cap.header, 'browser', 'Chromium (Playwright)'); set(target, cap.header, 'browser_version', browser.version());
          set(target, cap.header, 'auth_context', 'public'); set(target, cap.header, 'redaction_applied', 'false');
          set(target, cap.header, 'page_file', path.relative(ROOT, pageFile).replace(/\\/g,'/'));
          set(target, cap.header, 'dom_file', path.relative(ROOT,path.join(folder,'dom.html')).replace(/\\/g,'/'));
          set(target, cap.header, 'styles_file', path.relative(ROOT,path.join(folder,'styles.json')).replace(/\\/g,'/'));
          set(target, cap.header, 'a11y_file', path.relative(ROOT,path.join(folder,'a11y.yaml')).replace(/\\/g,'/'));
          set(target, cap.header, 'network_file', path.relative(ROOT,path.join(folder,'network.json')).replace(/\\/g,'/'));
          set(target, cap.header, 'console_file', path.relative(ROOT,path.join(folder,'console.json')).replace(/\\/g,'/'));
          set(target, cap.header, 'meta_file', path.relative(ROOT,path.join(folder,'meta.json')).replace(/\\/g,'/'));
          set(target, cap.header, 'checksum', screenshots.full_page.sha256);
          set(target, cap.header, 'notes', `Viewport/full-page PNGs verified at ${vp.name}; body text ${bodyText.trim().length} chars; horizontal overflow ${titleData.document.horizontalOverflow}; console messages ${consoleMessages.length}; failed requests ${failedRequests.length}; HTTP errors ${badResponses.length}.`);
          }
          for (const [kind, shot] of Object.entries(screenshots)) {
            const file = kind === 'viewport' ? viewportFile : pageFile;
            const key = `${captureId}-${kind}`;
            const existing = logRows.findIndex(old => old[0] === key);
            if (existing >= 0) logRows.splice(existing, 1);
            logRows.push([key, r.route_id, route, page.url(), 'default', 'CAPTURED', title, String(bodyText.length), 'false', path.relative(ROOT,file).replace(/\\/g,'/'), String(shot.width), String(shot.height), String(shot.bytes), shot.sha256, `responsive ${vp.name}; ${kind}`]);
          }
          capturedRows++;
          console.log(`CAPTURED ${r.route_id} ${vp.name} | ${title} | ${screenshots.viewport.width}x${screenshots.viewport.height}, full ${screenshots.full_page.width}x${screenshots.full_page.height}`);
        } catch (e) {
          failures++; console.error(`FAILED ${r.route_id} ${vp.name}: ${e.message}`);
          writeJson(path.join(folder, 'capture-error.json'), { route_id: r.route_id, route, viewport: vp, failed_at: new Date().toISOString(), error: e.message });
        } finally { await ctx.close(); }
        // Persist after each viewport so an interruption leaves a truthful checkpoint.
        if (target) writeCsv(MANIFEST, [cap.header, ...cap.rows]);
        writeCsv(LOG, [logHeader, ...logRows]);
      }
      const routeTable = routeTables[r.tableIndex];
      const routeRecord = routeTable.rows.find(row => row[routeTable.header.indexOf('id')] === r.route_id);
      if (routeRecord) {
        for (const vp of activeViewports) {
          const row = cap.rows.find(item => item[capIdx.route_id] === r.route_id && item[capIdx.viewport] === vp.name && item[capIdx.state] === 'default');
          const field = vp.name === '1440x900' ? 'desktop_capture_status' : vp.name === '768x1024' ? 'tablet_capture_status' : 'mobile_capture_status';
          const dynamicMeta = r.tableIndex === 2 ? JSON.parse(fs.readFileSync(path.join(ROOT, 'reference/public', r.dir, vp.name, 'meta.json'), 'utf8')) : null;
          if ((row && row[capIdx.status] === 'CAPTURED') || (dynamicMeta && dynamicMeta.screenshots.viewport.width === vp.width && dynamicMeta.screenshots.viewport.height === vp.height)) set(routeRecord, routeTable.header, field, `CAPTURED ${RUN_DATE}; verified viewport and full-page PNGs (${vp.name})`);
        }
        const manifestName = ['public-routes.csv', 'public-supplemental-routes.csv', 'public-dynamic-routes.csv'][r.tableIndex];
        writeCsv(path.join(ROOT, 'docs/m0/manifests', manifestName), [routeTable.header, ...routeTable.rows]);
      }
    }
  } finally { await browser.close(); }
  console.log(`DONE: ${capturedRows}/${routes.length * activeViewports.length} route-viewport captures; failures=${failures}; image records=${logRows.length}`);
  if (failures) process.exitCode = 1;
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
