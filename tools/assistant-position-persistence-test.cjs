/* eslint-disable no-console */
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const BASE = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'assistant-audit-artifacts');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function record(name, assistant, position, expected, actual, ok) {
  results.push({ name, assistant, position, expected, actual, status: ok ? 'PASS' : 'FAIL' });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} | ${assistant} | ${position} | ${actual}`);
}

const S = {
  public: {
    route: '/', alt: '/blog',
    launcher: 'button[aria-label="Open UpToSkills AI Assistant (drag to reposition)"]',
    dialog: '[role="dialog"][aria-label="UpToSkills AI Assistant"]',
    close: 'button[aria-label="Close AI Assistant"]',
    handle: '[role="dialog"] button[aria-label="Move AI assistant"]',
    key: 'uptoskills_assistant_position_public_anchor_v2'
  },
  interns_os: {
    route: '/interns-os/dashboard', alt: '/interns-os/tasks',
    launcher: 'button[aria-label="Open Interns OS Workflow Assistant (drag to reposition)"]',
    dialog: '[role="dialog"][aria-label="Interns OS Workflow Assistant"]',
    close: 'button[aria-label="Close Assistant"]',
    handle: '[role="dialog"] button[aria-label="Move AI assistant"]',
    key: 'uptoskills_assistant_position_interns_os_anchor_v2'
  }
};

async function ensureInternSession(page) {
  await page.evaluate(async () => {
    const email = `persist${Date.now()}${Math.floor(Math.random() * 10000)}@example.com`;
    await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ name: 'Persist Intern', email, password: 'securepass123', role: 'intern' }) });
    await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, password: 'securepass123' }) });
  });
}

async function goto(page, assistant, route) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
  if (assistant === 'interns_os') {
    await ensureInternSession(page);
    await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(600);
}

async function anchor(page, key) {
  return page.evaluate((k) => localStorage.getItem(k), key);
}

async function centerOf(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
  }, selector);
}

async function openClean(page, launcher) {
  await page.evaluate((sel) => {
    const btn = document.querySelector(sel);
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const pid = Math.floor(Math.random() * 100000);
    btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: pid, clientX: r.left + 2, clientY: r.top + 2, button: 0, pointerType: 'mouse' }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: pid, clientX: r.left + 2, clientY: r.top + 2 }));
    btn.click();
  }, launcher);
  await page.waitForTimeout(450);
}

async function close(page, closeSel) {
  const locator = page.locator(closeSel);
  if (await locator.count()) {
    await locator.click();
    await page.waitForTimeout(250);
  }
}

async function drag(page, selector, x, y) {
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + Math.min(20, box.width / 2), box.y + Math.min(12, box.height / 2));
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(250);
}

function closeEnough(a, b, tol = 3) {
  return a && b && Math.abs(a.x - b.x) <= tol && Math.abs(a.y - b.y) <= tol;
}

function parsedAnchor(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}

async function run() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const positions = [
    ['middle-left', 120, 384],
    ['top-right', 1300, 30],
    ['bottom-left', 30, 730],
    ['bottom-right', 1300, 730],
    ['centre', 683, 384],
    ['intermediate', 400, 250]
  ];

  for (const key of Object.keys(S)) {
    const cfg = S[key];
    const assistant = key === 'public' ? 'Public' : 'Interns OS';
    await goto(page, key, cfg.route);
    await page.evaluate((k) => localStorage.removeItem(k), cfg.key);

    for (const [label, x, y] of positions) {
      await goto(page, key, cfg.route);
      await page.evaluate((k) => localStorage.removeItem(k), cfg.key);
      await goto(page, key, cfg.route);

      // Open panel, then drag the panel itself to the intended location.
      await openClean(page, cfg.launcher);
      await drag(page, cfg.handle, x, y);
      const saved = await anchor(page, cfg.key);
      const savedObj = parsedAnchor(saved);
      const panelCenter = await centerOf(page, cfg.dialog);
      record('Drag saves anchor', assistant, label, 'stored anchor equals panel center',
        `${saved} vs ${JSON.stringify(panelCenter)}`, closeEnough(savedObj, panelCenter, 3));

      // Close/reopen 10 times; anchor and restored center must not drift.
      let stable = true;
      let lastCenter = panelCenter;
      for (let i = 0; i < 10; i++) {
        await close(page, cfg.close);
        const launcherCenter = await centerOf(page, cfg.launcher);
        const currentAnchor = await anchor(page, cfg.key);
        if (!closeEnough(launcherCenter, savedObj, 3) || currentAnchor !== saved) stable = false;
        await openClean(page, cfg.launcher);
        const reopenedCenter = await centerOf(page, cfg.dialog);
        const anchorAfter = await anchor(page, cfg.key);
        if (!closeEnough(reopenedCenter, savedObj, 3) || anchorAfter !== saved) stable = false;
        lastCenter = reopenedCenter;
      }
      record('10x close/reopen persistence', assistant, label, 'anchor and center unchanged',
        `anchor=${saved}, lastCenter=${JSON.stringify(lastCenter)}`, stable);

      // Reload persistence.
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(700);
      const afterReloadAnchor = await anchor(page, cfg.key);
      const launcherAfterReload = await centerOf(page, cfg.launcher);
      record('Reload persistence', assistant, label, 'saved anchor restored after reload',
        `${afterReloadAnchor}, center=${JSON.stringify(launcherAfterReload)}`,
        afterReloadAnchor === saved && closeEnough(launcherAfterReload, savedObj, 3));

      // Navigate away and back.
      await goto(page, key, cfg.alt);
      await goto(page, key, cfg.route);
      const afterNavAnchor = await anchor(page, cfg.key);
      const launcherAfterNav = await centerOf(page, cfg.launcher);
      record('Navigation persistence', assistant, label, 'saved anchor restored after navigation',
        `${afterNavAnchor}, center=${JSON.stringify(launcherAfterNav)}`,
        afterNavAnchor === saved && closeEnough(launcherAfterNav, savedObj, 3));

      // Resize: anchor may change only when safe clamping is required.
      const currentRect = (await centerOf(page, cfg.dialog)) || (await centerOf(page, cfg.launcher));
      await page.setViewportSize({ width: 1000, height: 700 });
      await page.waitForTimeout(300);
      const afterShrinkAnchor = await anchor(page, cfg.key);
      await page.setViewportSize({ width: 1366, height: 768 });
      await page.waitForTimeout(300);
      const afterRestoreAnchor = await anchor(page, cfg.key);
      const p = parsedAnchor(saved);
      const after = parsedAnchor(afterShrinkAnchor);
      // Saved centre outside the smaller viewport necessarily requires a
      // boundary correction; otherwise the anchor must remain untouched.
      const neededClamp = p.x < 0 || p.x > 1000 || p.y < 0 || p.y > 700;
      const safeAfter = Boolean(after) && after.x >= 0 && after.x <= 1000 && after.y >= 0 && after.y <= 700;
      const ok = neededClamp ? safeAfter && afterRestoreAnchor === afterShrinkAnchor : afterShrinkAnchor === saved && afterRestoreAnchor === saved;
      record('Resize persistence', assistant, label, neededClamp ? 'anchor safely clamped; no further drift' : 'anchor unchanged',
        `${saved} -> ${afterShrinkAnchor} -> ${afterRestoreAnchor} (clampNeeded=${neededClamp})`, ok);

      await close(page, cfg.close);
    }

    // Storage isolation
    await goto(page, 'public', S.public.route);
    const publicAnchor = await anchor(page, S.public.key);
    await goto(page, 'interns_os', S.interns_os.route);
    await drag(page, S.interns_os.launcher, 200, 200);
    const publicAfter = await anchor(page, S.public.key);
    record('Storage isolation', assistant, 'n/a', 'public anchor unchanged by intern drag',
      `${publicAnchor} | ${publicAfter}`, publicAnchor === publicAfter);
  }

  await browser.close();
  const summary = { total: results.length, PASS: results.filter(r => r.status === 'PASS').length, FAIL: results.filter(r => r.status === 'FAIL').length };
  fs.writeFileSync(path.join(OUT, 'persistence-results.json'), JSON.stringify({ summary, results }, null, 2));
  console.log('SUMMARY', JSON.stringify(summary));
  if (summary.FAIL > 0) process.exit(1);
}

run().catch(e => { console.error(e); process.exit(1); });
