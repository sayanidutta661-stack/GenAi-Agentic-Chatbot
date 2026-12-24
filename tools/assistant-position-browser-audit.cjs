/* eslint-disable no-console */
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const BASE = process.env.AUDIT_BASE_URL || 'https://uptoskills-recreation.vercel.app';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'assistant-audit-artifacts');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const screenshots = [];

function record(test, assistant, route, viewport, position, expected, actual, status, evidence) {
  results.push({ test, assistant, route, viewport, position, expected, actual, status, evidence: evidence || null });
  console.log(`[${status}] ${test} | ${assistant} | ${route} | ${viewport} | ${position}`);
}

async function ensureInternSession(page) {
  await page.evaluate(async () => {
    const email = `audit${Date.now()}${Math.floor(Math.random() * 1000)}@example.com`;
    await fetch('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ name: 'Audit Intern', email, password: 'securepass123', role: 'intern' })
    });
    await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email, password: 'securepass123' })
    });
  });
}

async function goto(page, route, assistant) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
  if (assistant === 'interns_os') {
    await ensureInternSession(page);
    await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(700);
}

function selectors(assistant) {
  if (assistant === 'public') {
    return {
      launcher: 'button[aria-label="Open UpToSkills AI Assistant (drag to reposition)"]',
      dialog: '[role="dialog"][aria-label="UpToSkills AI Assistant"]',
      close: 'button[aria-label="Close AI Assistant"]',
      handle: '[role="dialog"] button[aria-label="Move AI assistant"]',
      input: '#public-ai-input',
      send: 'button[aria-label="Send query"]',
      storage: 'uptoskills_assistant_position_public'
    };
  }
  return {
    launcher: 'button[aria-label="Open Interns OS Workflow Assistant (drag to reposition)"]',
    dialog: '[role="dialog"][aria-label="Interns OS Workflow Assistant"]',
    close: 'button[aria-label="Close Assistant"]',
    handle: '[role="dialog"] button[aria-label="Move AI assistant"]',
    input: 'input[placeholder*="Ask about intern"]',
    send: 'button[aria-label="Send query"]',
    storage: 'uptoskills_assistant_position_interns_os'
  };
}

async function rectOf(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
  }, selector);
}

async function viewportOf(page) {
  return page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
}

function inside(rect, vp, margin = 7) {
  return rect && rect.left >= margin && rect.top >= margin && rect.right <= vp.width - margin && rect.bottom <= vp.height - margin;
}

async function dragTo(page, selector, x, y) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`No box for ${selector}`);
  await page.mouse.move(box.x + Math.min(20, box.width / 2), box.y + Math.min(12, box.height / 2));
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(180);
}

async function cleanOpen(page, selector) {
  await page.evaluate((sel) => {
    const btn = document.querySelector(sel);
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const pid = Math.floor(Math.random() * 100000);
    btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: pid, clientX: r.left + 2, clientY: r.top + 2, button: 0, pointerType: 'mouse' }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: pid, clientX: r.left + 2, clientY: r.top + 2 }));
    btn.click();
  }, selector);
  await page.waitForTimeout(450);
}

async function closePanel(page, selector) {
  const c = page.locator(selector);
  if (await c.count()) {
    await c.click();
    await page.waitForTimeout(250);
  }
}

async function checkPanel(page, s, label, suffix) {
  const rect = await rectOf(page, s.dialog);
  const vp = await viewportOf(page);
  const vpLabel = `${vp.width}x${vp.height}`;
  const ok = inside(rect, vp);
  let evidence = null;
  if (!ok) {
    evidence = path.join(OUT, `fail-${suffix}.png`);
    await page.screenshot({ path: evidence });
    screenshots.push(evidence);
  }
  record('Expanded panel visibility', s.storage.includes('interns') ? 'Interns OS' : 'Public', page.url().replace(BASE, '') || '/', vpLabel, label,
    'fully inside viewport with controls accessible', rect ? `${JSON.stringify(rect)} inViewport=${ok}` : 'panel missing', ok ? 'PASS' : 'FAIL', evidence);
  return { rect, vp, ok };
}

async function run() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const publicRoutes = [
    ['/', 1], ['/login', 0], ['/register', 0], ['/forgot-password', 0],
    ['/intern-with-uptoskills', 1], ['/homejobs', 1], ['/leagues', 1], ['/arena', 1],
    ['/ai-interview', 1], ['/ai-assessment', 1], ['/ai-resume-builder', 1],
    ['/blog', 1], ['/help', 1], ['/support', 1], ['/assistant', 0]
  ];
  const internRoutes = ['/interns-os/dashboard', '/interns-os/tasks', '/interns-os/attendance', '/interns-os/ratings', '/interns-os/certificates', '/interns-os/team', '/interns-os/notices', '/interns-os/profile', '/interns-os/meetings', '/interns-os/requests', '/interns-os/notifications', '/interns-os/social', '/interns-os/knowledge', '/interns-os/discussions', '/interns-os/suggestions', '/interns-os/news', '/interns-os/interview', '/interns-os/opportunities', '/interns-os/assistant'];

  // 1. Route inventory: assistant visibility and panel visibility
  for (const [route, expected] of publicRoutes) {
    await goto(page, route, 'public');
    const s = selectors('public');
    const launcher = await page.locator(s.launcher).count();
    record('Route inventory', 'Public', route, '1366x768', 'n/a', `launcher count ${expected}`, String(launcher), launcher === expected ? 'PASS' : 'FAIL');
    if (launcher) {
      await cleanOpen(page, s.launcher);
      await checkPanel(page, s, 'default', `public-route-${route.replace(/\//g, '_')}`);
      await closePanel(page, s.close);
    }
  }

  for (const route of internRoutes) {
    await goto(page, route, 'interns_os');
    const s = selectors('interns_os');
    const launcher = await page.locator(s.launcher).count();
    const expected = route === '/interns-os/assistant' ? 0 : 1;
    record('Route inventory', 'Interns OS', route, '1366x768', 'n/a', `launcher count ${expected}`, String(launcher), launcher === expected ? 'PASS' : 'FAIL');
    if (launcher) {
      await cleanOpen(page, s.launcher);
      await checkPanel(page, s, 'default', `intern-route-${route.replace(/\//g, '_')}`);
      await closePanel(page, s.close);
    }
  }

  // 2. Position matrix on representative routes
  const positions = [
    ['top-left', 20, 20], ['top-centre', 683, 20], ['top-right', 1346, 20],
    ['left-centre', 20, 384], ['centre', 683, 384], ['right-centre', 1346, 384],
    ['bottom-left', 20, 748], ['bottom-centre', 683, 748], ['bottom-right', 1346, 748],
    ['grid-tl', 300, 200], ['grid-tc', 683, 200], ['grid-tr', 1066, 200],
    ['grid-ml', 300, 384], ['grid-mc', 683, 384], ['grid-mr', 1066, 384],
    ['grid-bl', 300, 600], ['grid-bc', 683, 600], ['grid-br', 1066, 600]
  ];

  for (const assistant of ['public', 'interns_os']) {
    const route = assistant === 'public' ? '/' : '/interns-os/dashboard';
    const s = selectors(assistant);
    for (const [label, x, y] of positions) {
      await goto(page, route, assistant);
      await dragTo(page, s.launcher, x, y);
      await cleanOpen(page, s.launcher);
      const first = await checkPanel(page, s, label, `${assistant}-${label}`);
      await closePanel(page, s.close);
      await cleanOpen(page, s.launcher);
      const second = await checkPanel(page, s, `${label}-reopen`, `${assistant}-${label}-reopen`);
      const stable = first.rect && second.rect && Math.abs(first.rect.left - second.rect.left) <= 2 && Math.abs(first.rect.top - second.rect.top) <= 2;
      record('Reopen stability', assistant === 'public' ? 'Public' : 'Interns OS', route, '1366x768', label,
        'panel position unchanged after close/reopen', `${first.rect?.left},${first.rect?.top} -> ${second.rect?.left},${second.rect?.top}`, stable ? 'PASS' : 'FAIL');
      await closePanel(page, s.close);
    }
  }

  // 3. Viewport matrix
  const viewports = [
    [320, 568], [360, 640], [375, 667], [390, 844], [414, 896], [430, 932], [480, 960],
    [600, 800], [768, 1024], [820, 1180], [1024, 768], [1280, 720], [1366, 768], [1440, 900],
    [1600, 900], [1920, 1080], [2560, 1440]
  ];
  for (const [w, h] of viewports) {
    await page.setViewportSize({ width: w, height: h });
    for (const assistant of ['public', 'interns_os']) {
      const route = assistant === 'public' ? '/' : '/interns-os/dashboard';
      await goto(page, route, assistant);
      const s = selectors(assistant);
      const launcherRect = await rectOf(page, s.launcher);
      const okLauncher = inside(launcherRect, { width: w, height: h });
      record('Launcher visibility', assistant === 'public' ? 'Public' : 'Interns OS', route, `${w}x${h}`, 'default',
        'launcher fully inside viewport', JSON.stringify(launcherRect), okLauncher ? 'PASS' : 'FAIL');
      await cleanOpen(page, s.launcher);
      await checkPanel(page, s, 'default', `viewport-${assistant}-${w}x${h}`);
      await closePanel(page, s.close);
    }
  }

  // 4. Resize while open and rapid resize
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const assistant of ['public', 'interns_os']) {
    const route = assistant === 'public' ? '/' : '/interns-os/dashboard';
    const s = selectors(assistant);
    await goto(page, route, assistant);
    await dragTo(page, s.launcher, 20, 20);
    await cleanOpen(page, s.launcher);
    for (const [w, h] of [[375, 667], [768, 1024], [1920, 1080], [1366, 768]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(250);
      await checkPanel(page, s, `resize-${w}x${h}`, `${assistant}-resize-${w}x${h}`);
    }
    const rapid = [[800, 600], [1600, 900], [400, 700], [1200, 500], [1366, 768]];
    for (const [w, h] of rapid) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60); }
    await page.waitForTimeout(400);
    await checkPanel(page, s, 'rapid-resize', `${assistant}-rapid-resize`);
    await closePanel(page, s.close);
    await cleanOpen(page, s.launcher);
    await checkPanel(page, s, 'rapid-resize-reopen', `${assistant}-rapid-resize-reopen`);
    await closePanel(page, s.close);
  }

  // 5. Expanded-panel dragging via handle
  for (const assistant of ['public', 'interns_os']) {
    const route = assistant === 'public' ? '/' : '/interns-os/dashboard';
    const s = selectors(assistant);
    await goto(page, route, assistant);
    await cleanOpen(page, s.launcher);
    for (const [label, x, y] of positions.slice(0, 9)) {
      await dragTo(page, s.handle, x, y);
      await checkPanel(page, s, `panel-drag-${label}`, `${assistant}-panel-drag-${label}`);
    }
    await closePanel(page, s.close);
  }

  // 6. Page scroll vs drag
  for (const assistant of ['public', 'interns_os']) {
    const route = assistant === 'public' ? '/' : '/interns-os/dashboard';
    const s = selectors(assistant);
    await goto(page, route, assistant);
    await cleanOpen(page, s.launcher);
    const before = await page.evaluate(() => window.scrollY);
    await dragTo(page, s.handle, 700, 400);
    const after = await page.evaluate(() => window.scrollY);
    record('Drag does not scroll page', assistant === 'public' ? 'Public' : 'Interns OS', route, '1366x768', 'handle', 'scrollY unchanged', `${before} -> ${after}`, before === after ? 'PASS' : 'FAIL');
    await closePanel(page, s.close);
  }

  // 7. Storage isolation
  await goto(page, '/', 'public');
  const publicBefore = await page.evaluate(() => localStorage.getItem('uptoskills_assistant_position_public'));
  await goto(page, '/interns-os/dashboard', 'interns_os');
  await dragTo(page, selectors('interns_os').launcher, 30, 30);
  const publicAfter = await page.evaluate(() => localStorage.getItem('uptoskills_assistant_position_public'));
  record('Storage isolation', 'Both', '/ -> /interns-os/dashboard', '1366x768', 'n/a', 'public storage unchanged by intern drag', `${publicBefore} | ${publicAfter}`, publicBefore === publicAfter ? 'PASS' : 'FAIL');

  await browser.close();

  const summary = {
    total: results.length,
    PASS: results.filter(r => r.status === 'PASS').length,
    FAIL: results.filter(r => r.status === 'FAIL').length,
    NOT_VERIFIED: results.filter(r => r.status === 'NOT_VERIFIED').length
  };
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ summary, results, screenshots }, null, 2));
  console.log('SUMMARY', JSON.stringify(summary));
}

run().catch(e => { console.error(e); process.exit(1); });
