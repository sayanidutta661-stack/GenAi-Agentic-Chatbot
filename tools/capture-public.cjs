#!/usr/bin/env node
/**
 * M0.1 public reference capture (desktop 1440x900).
 *
 * Reuses the existing local Playwright 1.65.0 installation:
 *   C:\Users\SAMSUNG USER\Documents\zendoc\node_modules\playwright
 * Override with PLAYWRIGHT_PATH if the library moves.
 *
 * Usage:
 *   node tools/capture-public.cjs                 # all configured routes
 *   node tools/capture-public.cjs PUB-006 PUB-001 # selected route IDs only
 *
 * Read-only: opens public pages, never submits forms, never logs in,
 * never types credentials, never uploads, never pays.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PLAYWRIGHT_PATH = process.env.PLAYWRIGHT_PATH ||
  'C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright';
const { chromium } = require(PLAYWRIGHT_PATH);

const ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(ROOT, 'reference', 'public');
const MANIFEST_DIR = path.join(OUT_ROOT, '_manifest');
const VIEWPORT = { width: 1440, height: 900 };
const DSF = 1;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ROUTES = [
  { id: 'PUB-006', route: '/intern-with-uptoskills', dir: 'intern-with-uptoskills', label: 'Internship Discovery' },
  { id: 'PUB-001', route: '/', dir: '_root', label: 'Home' },
  { id: 'PUB-026', route: '/ai-interview', dir: 'ai-interview', label: 'AI Interview' },
  { id: 'PUB-027', route: '/ai-assessment', dir: 'ai-assessment', label: 'AI Assessment' },
  { id: 'PUB-028', route: '/ai-resume-builder', dir: 'ai-resume-builder', label: 'AI Resume Builder' },
  { id: 'PUB-004', route: '/homejobs', dir: 'homejobs', label: 'Jobs Home' },
  { id: 'PUB-005', route: '/jobflow', dir: 'jobflow', label: 'JobFlow' },
  { id: 'PUB-S01', route: '/login', dir: 'login', label: 'Login' },
  { id: 'PUB-S02', route: '/register', dir: 'register', label: 'Registration' },
  { id: 'PUB-002', route: '/forcorporate', dir: 'forcorporate', label: 'For Corporate' },
  { id: 'PUB-003', route: '/forcollege', dir: 'forcollege', label: 'For College' },
  { id: 'PUB-011', route: '/leagues', dir: 'leagues', label: 'Leagues' },
  { id: 'PUB-019', route: '/arena', dir: 'arena', label: 'Arena' },
  { id: 'PUB-022', route: '/events', dir: 'events', label: 'Events' },
  { id: 'PUB-024', route: '/hackathons', dir: 'hackathons', label: 'Hackathons' },
  { id: 'PUB-018', route: '/subscription', dir: 'subscription', label: 'Subscription' },
  { id: 'PUB-034', route: '/help', dir: 'help', label: 'Help Center' },
  { id: 'PUB-039', route: '/blog', dir: 'blog', label: 'Blog' },
  { id: 'PUB-038', route: '/support', dir: 'support', label: 'Support' },
  { id: 'PUB-007', route: '/job-fairs', dir: 'job-fairs', label: 'Job Fairs' },
  { id: 'PUB-008', route: '/partner-with-us', dir: 'partner-with-us', label: 'Partner With Us' },
  { id: 'PUB-009', route: '/refer-and-earn', dir: 'refer-and-earn', label: 'Refer & Earn' },
  { id: 'PUB-010', route: '/campus-ambassador', dir: 'campus-ambassador', label: 'Campus Ambassador' },
  { id: 'PUB-012', route: '/leagues/all', dir: 'leagues/all', label: 'All Leagues' },
  { id: 'PUB-013', route: '/leagues/hall-of-fame', dir: 'leagues/hall-of-fame', label: 'League Hall of Fame' },
  { id: 'PUB-014', route: '/leagues/how-it-works', dir: 'leagues/how-it-works', label: 'How Leagues Work' },
  { id: 'PUB-015', route: '/leagues/claim', dir: 'leagues/claim', label: 'League Claim' },
  { id: 'PUB-016', route: '/leagues/pro-rewards', dir: 'leagues/pro-rewards', label: 'Pro Rewards' },
  { id: 'PUB-017', route: '/leagues/community', dir: 'leagues/community', label: 'League Community' },
  { id: 'PUB-020', route: '/arena/topics', dir: 'arena/topics', label: 'Arena Topics' },
  { id: 'PUB-021', route: '/arena/leetcode-alternative', dir: 'arena/leetcode-alternative', label: 'Arena LeetCode Alternative' },
  { id: 'PUB-023', route: '/events/community', dir: 'events/community', label: 'Community Events' },
  { id: 'PUB-025', route: '/startupthon', dir: 'startupthon', label: 'Startupthon' },
  { id: 'PUB-029', route: '/thrill', dir: 'thrill', label: 'Thrill' },
  { id: 'PUB-030', route: '/campus-collaboration', dir: 'campus-collaboration', label: 'Campus Collaboration' },
  { id: 'PUB-031', route: '/hire-better', dir: 'hire-better', label: 'Hire Better' },
  { id: 'PUB-032', route: '/college-services', dir: 'college-services', label: 'College Services' },
  { id: 'PUB-033', route: '/awards', dir: 'awards', label: 'Awards' },
  { id: 'PUB-035', route: '/help/search', dir: 'help/search', label: 'Help Search' },
  { id: 'PUB-036', route: '/help/guides', dir: 'help/guides', label: 'Help Guides' },
  { id: 'PUB-037', route: '/help/faqs', dir: 'help/faqs', label: 'Help FAQs' },
  { id: 'PUB-040', route: '/blog-shorts', dir: 'blog-shorts', label: 'Blog Shorts' },
  { id: 'PUB-041', route: '/rss', dir: 'rss', label: 'RSS' },
  { id: 'PUB-042', route: '/privacy-policy', dir: 'privacy-policy', label: 'Privacy Policy' },
  { id: 'PUB-043', route: '/terms', dir: 'terms', label: 'Terms' },
  { id: 'PUB-044', route: '/shipping-policy', dir: 'shipping-policy', label: 'Shipping Policy' },
  { id: 'PUB-045', route: '/cancellation-refunds', dir: 'cancellation-refunds', label: 'Cancellation and Refunds' },
  {
    id: 'PUB-D01',
    route: '/jobdetail/job-59273745',
    dir: '_dynamic/jobdetail/job-id',
    label: 'Job Detail (sample)',
    dynamic: true,
    note: 'Sample dynamic job-detail capture; actual URL retained in metadata.'
  }
];

for (const route of ROUTES) {
  route.url = 'https://uptoskills.com' + route.route;
}

const STATE_PLANS = {
  'PUB-006': [
    { name: 'discover-menu', action: 'hoverTopText', text: 'Discover', wait: 900 },
    { name: 'search-overlay', action: 'clickSelector', selector: 'button[aria-label="Open search"]', wait: 900 },
    { name: 'filter-data-ai', action: 'clickButtonTextScroll', text: 'Data & AI', scrollText: 'Open positions', wait: 1400 },
    { name: 'positions-expanded', action: 'clickTextScroll', text: 'Show more positions', scrollText: 'Open positions', wait: 1600 }
  ],
  'PUB-001': [
    { name: 'sidebar-expanded', action: 'clickSelector', selector: 'button[title="Toggle sidebar"]', wait: 900 },
    { name: 'consent-declined', action: 'clickButtonTextScroll', text: 'Decline', wait: 900, fullPage: true }
  ],
  'PUB-026': [
    { name: 'faq-open', action: 'openFirstDetails', wait: 700 }
  ],
  'PUB-027': [
    { name: 'faq-open', action: 'openFirstDetails', wait: 700 }
  ],
  'PUB-028': [],
  'PUB-004': [
    { name: 'faq-open', action: 'clickButtonTextScroll', text: 'How do I apply for a job or internship?', scrollText: 'How do I apply for a job or internship?', wait: 700 },
    { name: 'jobs-carousel-next', action: 'clickSelector', selector: 'button[aria-label="Next jobs"]', wait: 900 }
  ],
  'PUB-005': [
    { name: 'interns-filter', action: 'clickButtonTextScroll', text: 'Interns', wait: 1800 },
    { name: 'hiring-flow-tab', action: 'clickButtonTextScroll', text: 'Hiring Flow', scrollText: 'Hiring Flow', wait: 900 }
  ],
  'PUB-S01': [],
  'PUB-S02': [
    { name: 'role-hr', action: 'clickSelector', selector: 'button[aria-label="Select hr"]', wait: 1200 }
  ],
  'PUB-D01': [
    { name: 'read-more', action: 'clickButtonTextScroll', text: 'Read more', scrollText: 'Job Description', wait: 900 }
  ]
};

const selected = process.argv.slice(2).filter(a => !a.startsWith('-'));
const activeRoutes = selected.length ? ROUTES.filter(r => selected.includes(r.id)) : ROUTES;

if (!activeRoutes.length) {
  console.error('No matching route IDs. Known IDs: ' + ROUTES.map(r => r.id).join(', '));
  process.exit(2);
}

function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }
function writeJson(p, value) { fs.writeFileSync(p, JSON.stringify(value, null, 2), 'utf8'); }
function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function readCsvText(p) { return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''); }
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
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
function pngSize(buf) {
  if (!buf || buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
function slugifyState(s) { return s.replace(/[^a-z0-9-]+/gi, '-').toLowerCase(); }
function nowIso() { return new Date().toISOString(); }
function csvEscape(v) {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const step = Math.max(300, Math.floor(window.innerHeight * 0.85));
    const max = document.documentElement.scrollHeight || document.body.scrollHeight;
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await sleep(110);
    }
    window.scrollTo(0, max);
    await sleep(250);
    window.scrollTo(0, 0);
  });
}

async function navigateAndSettle(page, url) {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.waitForFunction(
    () => document.body && (document.body.innerText || '').trim().length > 80,
    { timeout: 30000 }
  ).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready ? document.fonts.ready : null).catch(() => {});
  await page.waitForTimeout(2500);
  await autoScroll(page);
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  return response;
}

function attachLogging(page) {
  const consoleMessages = [];
  const pageErrors = [];
  const failedRequests = [];
  const responses = [];
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleMessages.push({
        type: msg.type(),
        text: (msg.text() || '').slice(0, 1500),
        location: msg.location()
      });
    }
  });
  page.on('pageerror', err => {
    pageErrors.push({ name: err.name, message: String(err.message || err).slice(0, 1500) });
  });
  page.on('requestfailed', req => {
    failedRequests.push({
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType(),
      failure: req.failure() ? req.failure().errorText : 'unknown'
    });
  });
  page.on('response', resp => {
    try {
      const req = resp.request();
      const rt = req.resourceType();
      if (!['document', 'stylesheet', 'script', 'image', 'font', 'media', 'xhr', 'fetch'].includes(rt)) return;
      const headers = resp.headers();
      responses.push({
        url: resp.url(),
        status: resp.status(),
        resourceType: rt,
        contentType: headers['content-type'] || '',
        contentLength: headers['content-length'] || '',
        fromServiceWorker: resp.fromServiceWorker()
      });
    } catch (_) { /* ignore */ }
  });
  return { consoleMessages, pageErrors, failedRequests, responses };
}

/* ------------------------------ page extraction ------------------------------ */

function extractStructure() {
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const isVisible = el => {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.02;
  };
  const vrect = el => {
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) };
  };
  const drect = el => {
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top + window.scrollY), left: Math.round(r.left + window.scrollX), width: Math.round(r.width), height: Math.round(r.height) };
  };
  const meta = name => {
    const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
    return el ? el.getAttribute('content') : null;
  };
  const footerEl = document.querySelector('footer');
  const footer = footerEl ? {
    text: norm(footerEl.innerText).slice(0, 8000),
    links: [...footerEl.querySelectorAll('a[href]')].filter(isVisible).map(a => ({ text: norm(a.innerText).slice(0, 160), href: a.href, aria: a.getAttribute('aria-label') })).slice(0, 250),
    rect: drect(footerEl)
  } : null;

  const topFixed = [...document.querySelectorAll('body *')].filter(el => {
    if (!isVisible(el)) return false;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return (cs.position === 'fixed' || cs.position === 'sticky') && r.top < 40 && r.height >= 30 && r.height <= 220 && r.width >= 700;
  }).slice(0, 8).map(el => ({
    tag: el.tagName,
    className: String(el.className).slice(0, 240),
    rect: vrect(el),
    text: norm(el.innerText).slice(0, 1200),
    links: [...el.querySelectorAll('a[href]')].filter(isVisible).map(a => ({ text: norm(a.innerText).slice(0, 120), href: a.href, aria: a.getAttribute('aria-label') })).slice(0, 80),
    buttons: [...el.querySelectorAll('button')].filter(isVisible).map(b => ({ text: norm(b.innerText).slice(0, 120), aria: b.getAttribute('aria-label') })).slice(0, 80)
  }));

  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(isVisible).map(h => {
    const cs = getComputedStyle(h);
    return {
      tag: h.tagName.toLowerCase(),
      text: norm(h.innerText).slice(0, 400),
      rect: drect(h),
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      color: cs.color
    };
  }).filter(h => h.text).slice(0, 300);

  const buttons = [...document.querySelectorAll('button, [role="button"]')].filter(isVisible).map(b => ({
    text: norm(b.innerText).slice(0, 200),
    aria: b.getAttribute('aria-label'),
    type: b.getAttribute('type'),
    disabled: b.disabled === true || b.getAttribute('aria-disabled') === 'true',
    className: String(b.className).slice(0, 200),
    rect: vrect(b)
  })).filter(b => b.text || b.aria).slice(0, 500);

  const links = [...document.querySelectorAll('a[href]')].filter(isVisible).map(a => {
    const r = a.getBoundingClientRect();
    const inFooter = !!(footerEl && footerEl.contains(a));
    const group = inFooter ? 'footer' : (r.top < 120 ? 'top' : 'inline');
    return {
      text: norm(a.innerText).slice(0, 200),
      href: a.href,
      aria: a.getAttribute('aria-label'),
      group,
      rect: vrect(a)
    };
  }).filter(a => a.text || a.aria).slice(0, 1500);

  const sections = [...document.querySelectorAll('main section, section, main > div')].filter(isVisible).map(s => {
    const h = s.querySelector('h1,h2,h3,h4');
    return {
      tag: s.tagName.toLowerCase(),
      id: s.id || null,
      className: String(s.className).slice(0, 240),
      heading: h ? norm(h.innerText).slice(0, 200) : '',
      rect: drect(s),
      textLength: norm(s.innerText).length
    };
  }).filter(s => s.rect.height > 40 && s.textLength > 0).slice(0, 160);

  const cards = [...document.querySelectorAll('article, [class*="card" i], [class*="Card"]')].filter(isVisible).map(c => {
    const h = c.querySelector('h1,h2,h3,h4,h5');
    return {
      heading: h ? norm(h.innerText).slice(0, 200) : '',
      text: norm(c.innerText).slice(0, 700),
      hrefs: [...new Set([...c.querySelectorAll('a[href]')].map(a => a.href))].slice(0, 8),
      className: String(c.className).slice(0, 240),
      rect: drect(c)
    };
  }).filter(c => c.text.length > 15 && c.rect.width > 80 && c.rect.height > 40).slice(0, 250);

  const forms = [...document.querySelectorAll('form')].map((f, i) => ({
    index: i,
    action: f.getAttribute('action'),
    method: f.getAttribute('method'),
    text: norm(f.innerText).slice(0, 600),
    fields: [...f.querySelectorAll('input, select, textarea')].map(inp => ({
      tag: inp.tagName.toLowerCase(),
      type: inp.getAttribute('type'),
      name: inp.getAttribute('name'),
      placeholder: inp.getAttribute('placeholder'),
      ariaLabel: inp.getAttribute('aria-label'),
      required: inp.required === true,
      autocomplete: inp.getAttribute('autocomplete'),
      disabled: inp.disabled === true
    }))
  })).slice(0, 30);

  const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => {
    try {
      const data = JSON.parse(s.textContent);
      return { type: data['@type'] || (Array.isArray(data) ? 'array' : null), keys: Object.keys(data).slice(0, 20) };
    } catch (_) { return { type: 'UNPARSEABLE', keys: [] }; }
  });

  return {
    title: document.title,
    url: location.href,
    lang: document.documentElement.getAttribute('lang'),
    meta: {
      description: meta('description'),
      robots: meta('robots'),
      canonical: document.querySelector('link[rel="canonical"]') ? document.querySelector('link[rel="canonical"]').href : null,
      ogTitle: meta('og:title'),
      ogDescription: meta('og:description'),
      ogImage: meta('og:image'),
      ogUrl: meta('og:url'),
      ogType: meta('og:type'),
      twitterCard: meta('twitter:card'),
      twitterTitle: meta('twitter:title'),
      themeColor: meta('theme-color')
    },
    viewportMeta: document.querySelector('meta[name="viewport"]') ? document.querySelector('meta[name="viewport"]').content : null,
    bodyTextLength: norm(document.body.innerText).length,
    bodyHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
    counts: {
      links: document.querySelectorAll('a[href]').length,
      buttons: document.querySelectorAll('button').length,
      images: document.querySelectorAll('img').length,
      svgs: document.querySelectorAll('svg').length,
      forms: document.querySelectorAll('form').length,
      inputs: document.querySelectorAll('input,select,textarea').length,
      sections: document.querySelectorAll('section').length,
      h1: document.querySelectorAll('h1').length,
      h2: document.querySelectorAll('h2').length,
      h3: document.querySelectorAll('h3').length,
      iframes: document.querySelectorAll('iframe').length,
      videos: document.querySelectorAll('video').length,
      tables: document.querySelectorAll('table').length,
      lists: document.querySelectorAll('ul,ol').length
    },
    landmarks: {
      header: document.querySelectorAll('header').length,
      nav: document.querySelectorAll('nav').length,
      main: document.querySelectorAll('main').length,
      footer: document.querySelectorAll('footer').length,
      aside: document.querySelectorAll('aside').length
    },
    topFixed,
    headings,
    buttons,
    links,
    sections,
    cards,
    forms,
    footer,
    jsonLd,
    iframes: [...document.querySelectorAll('iframe')].map(f => ({ src: f.src, title: f.title, rect: vrect(f) })).slice(0, 30),
    videos: [...document.querySelectorAll('video')].map(v => ({ src: v.currentSrc || v.src, poster: v.poster, rect: vrect(v) })).slice(0, 20),
    bodyTextSample: norm(document.body.innerText).slice(0, 3000)
  };
}

function extractStyles() {
  const isVisible = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  const styleProps = [
    'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform',
    'color', 'backgroundColor', 'backgroundImage',
    'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'borderRadius',
    'boxShadow', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'gap',
    'display', 'position', 'width', 'height', 'maxWidth', 'minWidth',
    'gridTemplateColumns', 'flexDirection', 'justifyContent', 'alignItems',
    'transition', 'animation', 'opacity', 'overflow', 'zIndex'
  ];
  const pick = (el, selector) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const out = { selector, tag: el.tagName.toLowerCase(), className: String(el.className).slice(0, 240), text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 220), rect: { width: Math.round(r.width), height: Math.round(r.height) } };
    for (const p of styleProps) out[p] = cs[p];
    return out;
  };
  const selectors = [
    'html', 'body', 'h1', 'h2', 'h3', 'h4', 'p', 'a', 'button', 'input', 'textarea', 'select',
    'footer', 'main', 'nav', 'header', '[role="dialog"]', 'article',
    '[class*="max-w-7xl"]', '[class*="max-w-6xl"]', '[class*="max-w-5xl"]',
    '[class*="card" i]', '[class*="container" i]'
  ];
  const result = {};
  for (const sel of selectors) {
    let els = [];
    try { els = [...document.querySelectorAll(sel)].filter(isVisible); } catch (_) { els = []; }
    const limit = ['p', 'a', 'button', 'article', '[class*="card" i]'].includes(sel) ? 8 : 5;
    result[sel] = els.slice(0, limit).map(el => pick(el, sel));
  }

  const firstVisible = sel => { try { return [...document.querySelectorAll(sel)].find(isVisible) || null; } catch (_) { return null; } };
  const header = [...document.querySelectorAll('body *')].find(el => {
    if (!isVisible(el)) return false;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return (cs.position === 'fixed' || cs.position === 'sticky') && r.top < 40 && r.height >= 30 && r.height <= 220 && r.width >= 700;
  }) || null;
  result['__header'] = header ? pick(header, 'fixed-header') : null;
  const navLink = [...document.querySelectorAll('a[href]')].find(a => isVisible(a) && a.getBoundingClientRect().top < 120) || null;
  result['__topLink'] = navLink ? pick(navLink, 'top-nav-link') : null;
  const cta = [...document.querySelectorAll('button, a[href]')].find(el => {
    if (!isVisible(el)) return false;
    const cs = getComputedStyle(el);
    const txt = (el.innerText || '').trim();
    return txt.length > 2 && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none');
  }) || null;
  result['__firstCta'] = cta ? pick(cta, 'first-visible-cta') : null;
  const card = firstVisible('[class*="card" i], article');
  result['__firstCard'] = card ? pick(card, 'first-card') : null;

  const palette = {};
  const fontSizes = {};
  const fontWeights = {};
  const fontFamilies = {};
  const radii = {};
  const shadows = {};
  const paddings = {};
  const margins = {};
  const backgrounds = {};
  const all = [...document.querySelectorAll('body *')].slice(0, 7000);
  for (const el of all) {
    if (!isVisible(el)) continue;
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'noscript', 'path', 'g', 'defs', 'clippath'].includes(tag)) continue;
    const cs = getComputedStyle(el);
    const add = (obj, key) => { if (key && key !== 'rgba(0, 0, 0, 0)' && key !== 'transparent') obj[key] = (obj[key] || 0) + 1; };
    add(palette, cs.color);
    add(palette, cs.backgroundColor);
    if (parseFloat(cs.borderTopWidth) > 0) add(palette, cs.borderTopColor);
    add(backgrounds, cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 300) : null);
    add(fontSizes, cs.fontSize);
    add(fontWeights, cs.fontWeight);
    add(fontFamilies, cs.fontFamily);
    add(radii, cs.borderRadius !== '0px' ? cs.borderRadius : null);
    add(shadows, cs.boxShadow !== 'none' ? cs.boxShadow : null);
    add(paddings, cs.padding);
    add(margins, cs.margin);
  }
  const top = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, count]) => ({ value, count }));

  const cssVariables = {};
  try {
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch (_) { continue; }
      if (!rules) continue;
      for (const rule of rules) {
        if (!rule.style) continue;
        for (let i = 0; i < rule.style.length; i++) {
          const prop = rule.style[i];
          if (prop && prop.startsWith('--')) cssVariables[prop] = rule.style.getPropertyValue(prop).trim();
        }
      }
    }
  } catch (_) { /* ignore */ }

  return {
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    keyElements: result,
    palette: top(palette, 80),
    fontSizes: top(fontSizes, 40),
    fontWeights: top(fontWeights, 20),
    fontFamilies: top(fontFamilies, 20),
    radii: top(radii, 30),
    shadows: top(shadows, 25),
    paddings: top(paddings, 40),
    margins: top(margins, 30),
    backgroundImages: top(backgrounds, 30),
    cssVariables: Object.fromEntries(Object.entries(cssVariables).slice(0, 800))
  };
}

function extractAssets() {
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const abs = u => { try { return u ? new URL(u, location.href).href : null; } catch (_) { return u || null; } };
  const rect = el => { const r = el.getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height), top: Math.round(r.top + scrollY) }; };
  const images = [...document.querySelectorAll('img')].map(img => ({
    src: abs(img.currentSrc || img.getAttribute('src')),
    srcAttr: abs(img.getAttribute('src')),
    srcset: img.getAttribute('srcset') ? img.getAttribute('srcset').slice(0, 2000) : null,
    dataSrc: img.getAttribute('data-src') ? abs(img.getAttribute('data-src')) : null,
    alt: img.getAttribute('alt'),
    title: img.getAttribute('title'),
    naturalWidth: img.naturalWidth || null,
    naturalHeight: img.naturalHeight || null,
    loading: img.getAttribute('loading'),
    decoding: img.getAttribute('decoding'),
    className: String(img.className).slice(0, 200),
    rect: rect(img)
  })).slice(0, 700);

  const sources = [...document.querySelectorAll('picture source')].map(s => ({
    srcset: s.getAttribute('srcset') ? s.getAttribute('srcset').slice(0, 2000) : null,
    media: s.getAttribute('media'),
    type: s.getAttribute('type')
  })).slice(0, 100);

  const bgMap = new Map();
  for (const el of [...document.querySelectorAll('body *')].slice(0, 7000)) {
    const cs = getComputedStyle(el);
    if (!cs.backgroundImage || cs.backgroundImage === 'none') continue;
    const urls = [...cs.backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => abs(m[1]));
    for (const u of urls) {
      if (!u || bgMap.has(u)) continue;
      bgMap.set(u, { url: u, tag: el.tagName.toLowerCase(), className: String(el.className).slice(0, 180), rect: rect(el) });
    }
  }

  const svgs = [...document.querySelectorAll('svg')].map((svg, i) => ({
    index: i,
    ariaLabel: svg.getAttribute('aria-label'),
    role: svg.getAttribute('role'),
    viewBox: svg.getAttribute('viewBox'),
    className: String(svg.getAttribute('class') || '').slice(0, 200),
    width: svg.getAttribute('width'),
    height: svg.getAttribute('height'),
    rect: rect(svg),
    outerHTML: (svg.outerHTML || '').slice(0, 1200)
  })).filter(s => s.rect.width > 0 && s.rect.height > 0).slice(0, 150);

  const fonts = [];
  try {
    for (const f of document.fonts) fonts.push({ family: f.family, weight: f.weight, style: f.style, status: f.status });
  } catch (_) { /* ignore */ }

  const iconLinks = [...document.querySelectorAll('link[rel*="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map(l => ({ rel: l.rel, href: abs(l.href), sizes: l.sizes ? l.sizes.value : null, type: l.type || null }));
  const ogImage = document.querySelector('meta[property="og:image"]');

  return {
    images,
    pictureSources: sources,
    backgroundImages: [...bgMap.values()].slice(0, 250),
    svgs,
    svgCount: document.querySelectorAll('svg').length,
    fonts,
    iconLinks,
    ogImage: ogImage ? abs(ogImage.content) : null,
    videos: [...document.querySelectorAll('video')].map(v => ({ src: abs(v.currentSrc || v.getAttribute('src')), poster: abs(v.getAttribute('poster')), autoplay: v.autoplay, muted: v.muted, loop: v.loop })).slice(0, 30),
    audios: [...document.querySelectorAll('audio')].map(a => ({ src: abs(a.currentSrc || a.getAttribute('src')) })).slice(0, 30),
    canvases: [...document.querySelectorAll('canvas')].length,
    embeddedIframes: [...document.querySelectorAll('iframe')].map(f => ({ src: abs(f.getAttribute('src')), title: f.getAttribute('title'), rect: rect(f) })).slice(0, 30)
  };
}

function extractState() {
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const vis = el => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  const visibleLinks = [...document.querySelectorAll('a[href]')].filter(vis).map(a => ({
    text: norm(a.innerText).slice(0, 160), href: a.href, aria: a.getAttribute('aria-label'),
    top: Math.round(a.getBoundingClientRect().top), left: Math.round(a.getBoundingClientRect().left)
  })).slice(0, 300);
  const visibleButtons = [...document.querySelectorAll('button')].filter(vis).map(b => ({
    text: norm(b.innerText).slice(0, 160), aria: b.getAttribute('aria-label'), type: b.getAttribute('type'),
    top: Math.round(b.getBoundingClientRect().top), left: Math.round(b.getBoundingClientRect().left)
  })).slice(0, 300);
  const dialogs = [...document.querySelectorAll('[role="dialog"], [aria-modal="true"], [class*="modal" i], [class*="Modal"]')].filter(vis).map(d => ({
    role: d.getAttribute('role'), ariaModal: d.getAttribute('aria-modal'),
    text: norm(d.innerText).slice(0, 2000),
    className: String(d.className).slice(0, 240)
  })).slice(0, 10);
  return {
    title: document.title,
    url: location.href,
    bodyHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
    bodyTextLength: norm(document.body.innerText).length,
    visibleTextSample: norm(document.body.innerText).slice(0, 4000),
    visibleLinks,
    visibleButtons,
    dialogs,
    openDetails: [...document.querySelectorAll('details[open]')].map(d => norm(d.innerText).slice(0, 1500)),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].filter(vis).map(h => norm(h.innerText).slice(0, 200)).filter(Boolean).slice(0, 80)
  };
}

/* ------------------------------ state actions ------------------------------ */

async function findTextRect(page, text, region = 'any') {
  return page.evaluate(({ text, region }) => {
    const norm = s => (s || '').replace(/\s+/g, ' ').trim();
    const visible = el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
    };
    const candidates = [];
    for (const el of document.querySelectorAll('button,a,summary,div,span,label,li')) {
      if (!visible(el)) continue;
      const t = norm(el.innerText);
      if (t !== text) continue;
      const r = el.getBoundingClientRect();
      if (region === 'top' && !(r.top < 125 && r.bottom > 0 && r.left > 90)) continue;
      if (region === 'left' && !(r.left < 130 && r.top > 80 && r.width < 160)) continue;
      candidates.push({ el, r, area: r.width * r.height });
    }
    candidates.sort((a, b) => a.area - b.area);
    if (!candidates.length) return null;
    const c = candidates[0];
    return { x: c.r.left + c.r.width / 2, y: c.r.top + c.r.height / 2, tag: c.el.tagName, className: String(c.el.className).slice(0, 200), width: Math.round(c.r.width), height: Math.round(c.r.height) };
  }, { text, region });
}

async function findButtonRect(page, text) {
  return page.evaluate(({ text }) => {
    const norm = s => (s || '').replace(/\s+/g, ' ').trim();
    const candidates = [];
    for (const b of document.querySelectorAll('button')) {
      const r = b.getBoundingClientRect();
      const cs = getComputedStyle(b);
      if (r.width <= 0 || r.height <= 0 || cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (norm(b.innerText) !== text) continue;
      candidates.push({ b, r, area: r.width * r.height });
    }
    candidates.sort((a, b) => a.area - b.area);
    if (!candidates.length) return null;
    const c = candidates[0];
    return { x: c.r.left + c.r.width / 2, y: c.r.top + c.r.height / 2, tag: c.b.tagName, className: String(c.b.className).slice(0, 200), width: Math.round(c.r.width), height: Math.round(c.r.height) };
  }, { text });
}

async function scrollToText(page, text) {
  const r = await findTextRect(page, text, 'any');
  if (!r) return false;
  await page.evaluate(({ y }) => window.scrollTo(0, Math.max(0, y - 220)), { y: r.y + await page.evaluate(() => window.scrollY) });
  await page.waitForTimeout(400);
  return true;
}

async function runStateAction(page, plan) {
  switch (plan.action) {
    case 'hoverTopText': {
      const r = await findTextRect(page, plan.text, 'top');
      if (!r) throw new Error('text not found in top region: ' + plan.text);
      await page.mouse.move(r.x, r.y);
      await page.waitForTimeout(plan.wait || 700);
      return { action: plan.action, text: plan.text, target: r };
    }
    case 'hoverLeftText': {
      const r = await findTextRect(page, plan.text, 'left');
      if (!r) throw new Error('text not found in left region: ' + plan.text);
      await page.mouse.move(r.x, r.y);
      await page.waitForTimeout(plan.wait || 700);
      return { action: plan.action, text: plan.text, target: r };
    }
    case 'clickText': {
      const r = await findTextRect(page, plan.text, 'any');
      if (!r) throw new Error('text not found: ' + plan.text);
      await page.mouse.click(r.x, r.y);
      await page.waitForTimeout(plan.wait || 700);
      return { action: plan.action, text: plan.text, target: r };
    }
    case 'clickButtonTextScroll': {
      const r = await findButtonRect(page, plan.text);
      if (!r) throw new Error('button text not found: ' + plan.text);
      await page.evaluate(({ y }) => window.scrollTo(0, Math.max(0, y - 260)), { y: r.y + await page.evaluate(() => window.scrollY) });
      await page.waitForTimeout(400);
      const r2 = await findButtonRect(page, plan.text);
      if (!r2) throw new Error('button text not found after scroll: ' + plan.text);
      await page.mouse.click(r2.x, r2.y);
      await page.waitForTimeout(plan.wait || 700);
      if (plan.scrollText) {
        const sr = await findTextRect(page, plan.scrollText, 'any');
        if (sr) {
          await page.evaluate(({ y }) => window.scrollTo(0, Math.max(0, y - 160)), { y: sr.y + await page.evaluate(() => window.scrollY) });
          await page.waitForTimeout(500);
        }
      }
      return { action: plan.action, text: plan.text, target: r2, scrolledTo: plan.scrollText || null };
    }
    case 'clickTextScroll': {
      const r = await findTextRect(page, plan.text, 'any');
      if (!r) throw new Error('text not found: ' + plan.text);
      await page.evaluate(({ x, y }) => {
        window.scrollTo(0, Math.max(0, y - 260));
      }, { x: r.x, y: r.y + await page.evaluate(() => window.scrollY) });
      await page.waitForTimeout(400);
      const r2 = await findTextRect(page, plan.text, 'any');
      if (!r2) throw new Error('text not found after scroll: ' + plan.text);
      await page.mouse.click(r2.x, r2.y);
      await page.waitForTimeout(plan.wait || 700);
      if (plan.scrollText) {
        const sr = await findTextRect(page, plan.scrollText, 'any');
        if (sr) {
          await page.evaluate(({ y }) => window.scrollTo(0, Math.max(0, y - 160)), { y: sr.y + await page.evaluate(() => window.scrollY) });
          await page.waitForTimeout(500);
        }
      }
      return { action: plan.action, text: plan.text, target: r2, scrolledTo: plan.scrollText || null };
    }
    case 'clickSelector': {
      const loc = page.locator(plan.selector).first();
      await loc.waitFor({ state: 'visible', timeout: 10000 });
      await loc.scrollIntoViewIfNeeded();
      await loc.click();
      await page.waitForTimeout(plan.wait || 700);
      return { action: plan.action, selector: plan.selector };
    }
    case 'openFirstDetails': {
      const details = page.locator('details').first();
      await details.waitFor({ state: 'visible', timeout: 10000 });
      await details.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await details.locator('summary').click();
      await page.waitForTimeout(plan.wait || 600);
      return { action: plan.action, opened: true };
    }
    default:
      throw new Error('unknown action: ' + plan.action);
  }
}

/* ------------------------------ capture ------------------------------ */

async function captureState(browser, cfg, plan, defaultMeta) {
  const stateDir = path.join(OUT_ROOT, cfg.dir, '1440x900', 'states', slugifyState(plan.name));
  ensureDir(stateDir);
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DSF, locale: 'en-IN',
    timezoneId: 'Asia/Kolkata', userAgent: UA
  });
  const page = await context.newPage();
  const started = nowIso();
  let actionResult = null;
  let actionError = null;
  try {
    await navigateAndSettle(page, cfg.url);
    actionResult = await runStateAction(page, plan);
  } catch (e) {
    actionError = String(e && e.message ? e.message : e);
  }
  if (plan.fullPage) {
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await page.waitForTimeout(500);
  }

  let buf = null, dims = null, err = null;
  try {
    buf = await page.screenshot({ fullPage: false, animations: 'disabled', timeout: 30000 });
    dims = pngSize(buf);
    fs.writeFileSync(path.join(stateDir, 'viewport.png'), buf);
  } catch (e) { err = String(e && e.message ? e.message : e); }

  let fullBuf = null, fullDims = null, fullErr = null;
  if (plan.fullPage) {
    try {
      fullBuf = await page.screenshot({ fullPage: true, animations: 'disabled', timeout: 60000 });
      fullDims = pngSize(fullBuf);
      fs.writeFileSync(path.join(stateDir, 'page.png'), fullBuf);
    } catch (e) { fullErr = String(e && e.message ? e.message : e); }
  }

  const stateData = await page.evaluate(extractState).catch(e => ({ extractionError: String(e && e.message ? e.message : e) }));
  const a11y = await page.locator('body').ariaSnapshot({ timeout: 15000 }).catch(e => 'A11Y_UNAVAILABLE: ' + String(e && e.message ? e.message : e));
  fs.writeFileSync(path.join(stateDir, 'a11y.yaml'), a11y, 'utf8');
  const record = {
    state: plan.name,
    planned_action: plan,
    action_result: actionResult,
    action_error: actionError,
    screenshot_error: err,
    full_page_screenshot_error: fullErr,
    full_page_screenshot: fullBuf ? {
      path: path.relative(ROOT, path.join(stateDir, 'page.png')).replace(/\\/g, '/'),
      width: fullDims ? fullDims.width : null,
      height: fullDims ? fullDims.height : null,
      bytes: fullBuf.length,
      sha256: sha256(fullBuf),
      verified: !!(fullDims && fullDims.width === VIEWPORT.width && fullDims.height >= VIEWPORT.height && fullBuf.length > 10000)
    } : null,
    screenshot: buf ? {
      path: path.relative(ROOT, path.join(stateDir, 'viewport.png')).replace(/\\/g, '/'),
      width: dims ? dims.width : null,
      height: dims ? dims.height : null,
      bytes: buf.length,
      sha256: sha256(buf),
      verified: !!(dims && dims.width === VIEWPORT.width && dims.height === VIEWPORT.height && buf.length > 10000)
    } : null,
    captured_at: started,
    final_url: stateData.url || page.url(),
    body_text_length: stateData.bodyTextLength,
    body_height: stateData.bodyHeight,
    observed_change: defaultMeta ? stateData.bodyTextLength !== defaultMeta.body_text_length || (stateData.dialogs && stateData.dialogs.length > 0) : null,
    data: stateData
  };
  writeJson(path.join(stateDir, 'state.json'), record);
  await context.close();
  return record;
}

async function captureRoute(browser, cfg) {
  const dir = path.join(OUT_ROOT, cfg.dir, '1440x900');
  ensureDir(dir);
  const batchTag = process.env.CAPTURE_BATCH_TAG || '002';
  const captureId = `${cfg.id}-1440-default-20261121-${batchTag}`;
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DSF, locale: 'en-IN',
    timezoneId: 'Asia/Kolkata', userAgent: UA
  });
  const page = await context.newPage();
  const logs = attachLogging(page);
  const startedAt = nowIso();
  let response = null, navError = null;
  try {
    response = await navigateAndSettle(page, cfg.url);
  } catch (e) {
    navError = String(e && e.message ? e.message : e);
  }

  let viewportBuf = null, fullBuf = null, viewportDims = null, fullDims = null;
  let screenshotError = null;
  try {
    viewportBuf = await page.screenshot({ fullPage: false, animations: 'disabled', timeout: 30000 });
    viewportDims = pngSize(viewportBuf);
    fs.writeFileSync(path.join(dir, 'viewport.png'), viewportBuf);
  } catch (e) { screenshotError = 'viewport: ' + String(e && e.message ? e.message : e); }

  try {
    fullBuf = await page.screenshot({ fullPage: true, animations: 'disabled', timeout: 90000 });
    fullDims = pngSize(fullBuf);
    fs.writeFileSync(path.join(dir, 'page.png'), fullBuf);
  } catch (e) {
    screenshotError = (screenshotError ? screenshotError + ' | ' : '') + 'full: ' + String(e && e.message ? e.message : e);
  }

  const dom = await page.content().catch(() => '');
  fs.writeFileSync(path.join(dir, 'dom.html'), dom, 'utf8');
  const pageText = await page.evaluate(() => document.body ? document.body.innerText : '').catch(() => '');
  fs.writeFileSync(path.join(dir, 'page.txt'), pageText, 'utf8');
  const a11y = await page.locator('body').ariaSnapshot({ timeout: 20000 }).catch(e => 'A11Y_UNAVAILABLE: ' + String(e && e.message ? e.message : e));
  fs.writeFileSync(path.join(dir, 'a11y.yaml'), a11y, 'utf8');

  const structure = await page.evaluate(extractStructure).catch(e => ({ extractionError: String(e && e.message ? e.message : e) }));
  const styles = await page.evaluate(extractStyles).catch(e => ({ extractionError: String(e && e.message ? e.message : e) }));
  const assets = await page.evaluate(extractAssets).catch(e => ({ extractionError: String(e && e.message ? e.message : e) }));
  writeJson(path.join(dir, 'structure.json'), structure);
  writeJson(path.join(dir, 'styles.json'), styles);
  writeJson(path.join(dir, 'assets.json'), assets);

  const network = {
    captured_at: startedAt,
    totalResponses: logs.responses.length,
    byResourceType: logs.responses.reduce((acc, r) => { acc[r.resourceType] = (acc[r.resourceType] || 0) + 1; return acc; }, {}),
    failedRequests: logs.failedRequests,
    responses: logs.responses.slice(0, 1500)
  };
  writeJson(path.join(dir, 'network.json'), network);
  writeJson(path.join(dir, 'console.json'), {
    console: logs.consoleMessages.slice(0, 300),
    pageErrors: logs.pageErrors.slice(0, 100)
  });

  const meaningfulControls = structure && structure.counts
    ? (structure.counts.links || 0) + (structure.counts.buttons || 0)
    : 0;
  const hasMeaningfulPageContent = !!(structure && (
    structure.bodyTextLength >= 120 ||
    meaningfulControls >= 3 ||
    (structure.counts && structure.counts.videos > 0)
  ));
  const genericShell = !!(structure && (
    structure.extractionError ||
    !hasMeaningfulPageContent
  ));

  const meta = {
    capture_id: captureId,
    platform: 'public',
    route_id: cfg.id,
    route: cfg.route,
    page_label: cfg.label,
    dynamic: !!cfg.dynamic,
    note: cfg.note || null,
    url: cfg.url,
    final_url: page.url(),
    http_status: response ? response.status() : null,
    title: structure.title || null,
    meta_description: structure.meta ? structure.meta.description : null,
    canonical: structure.meta ? structure.meta.canonical : null,
    viewport: { width: VIEWPORT.width, height: VIEWPORT.height, device_scale_factor: DSF },
    browser: 'Chromium (Playwright)',
    browser_version: browser.version(),
    auth_context: 'public',
    redaction_applied: false,
    captured_at: startedAt,
    nav_error: navError,
    generic_shell: genericShell,
    body_text_length: structure.bodyTextLength || 0,
    body_height: structure.bodyHeight || null,
    headings_count: structure.headings ? structure.headings.length : 0,
    counts: structure.counts || null,
    screenshots: {
      viewport: viewportBuf ? {
        path: path.relative(ROOT, path.join(dir, 'viewport.png')).replace(/\\/g, '/'),
        width: viewportDims ? viewportDims.width : null,
        height: viewportDims ? viewportDims.height : null,
        bytes: viewportBuf.length,
        sha256: sha256(viewportBuf),
        verified: !!(viewportDims && viewportDims.width === VIEWPORT.width && viewportDims.height === VIEWPORT.height && viewportBuf.length > 10000)
      } : null,
      full_page: fullBuf ? {
        path: path.relative(ROOT, path.join(dir, 'page.png')).replace(/\\/g, '/'),
        width: fullDims ? fullDims.width : null,
        height: fullDims ? fullDims.height : null,
        bytes: fullBuf.length,
        sha256: sha256(fullBuf),
        verified: !!(fullDims && fullDims.width === VIEWPORT.width && fullDims.height >= VIEWPORT.height && fullBuf.length > 10000),
        covers_document_height: !!(fullDims && structure.bodyHeight && fullDims.height >= structure.bodyHeight - 60)
      } : null
    },
    screenshot_error: screenshotError,
    console_errors: logs.consoleMessages.filter(m => m.type === 'error').length,
    console_warnings: logs.consoleMessages.filter(m => m.type === 'warning').length,
    page_errors: logs.pageErrors.length,
    failed_requests: logs.failedRequests.length,
    states: []
  };
  writeJson(path.join(dir, 'meta.json'), meta);

  const stateRecords = [];
  for (const plan of (STATE_PLANS[cfg.id] || [])) {
    const rec = await captureState(browser, cfg, plan, meta);
    stateRecords.push(rec);
    console.log(`  state ${cfg.id} ${plan.name}: ${rec.screenshot && rec.screenshot.verified ? 'VERIFIED' : 'CHECK'} ${rec.action_error ? '| action error: ' + rec.action_error : ''}`);
  }
  meta.states = stateRecords.map(s => ({
    name: s.state,
    action: s.planned_action,
    screenshot: s.screenshot,
    action_error: s.action_error,
    observed_change: s.observed_change,
    final_url: s.final_url
  }));
  meta.states_captured = stateRecords.filter(s => s.screenshot && s.screenshot.verified).length;
  writeJson(path.join(dir, 'meta.json'), meta);

  await context.close();
  return meta;
}

/* ------------------------------ main ------------------------------ */

(async () => {
  ensureDir(MANIFEST_DIR);
  const results = [];
  const finalizeOnly = process.argv.includes('--finalize-only');
  if (!finalizeOnly) {
    const browser = await chromium.launch({ headless: true });
    console.log(`Playwright: ${PLAYWRIGHT_PATH}`);
    console.log(`Routes: ${activeRoutes.map(r => r.id).join(', ')}`);
    for (const cfg of activeRoutes) {
      console.log(`\nCapturing ${cfg.id} ${cfg.route}`);
      try {
        const meta = await captureRoute(browser, cfg);
        results.push(meta);
        console.log(`  title: ${meta.title}`);
        console.log(`  body text: ${meta.body_text_length}; height: ${meta.body_height}`);
        console.log(`  viewport: ${meta.screenshots.viewport && meta.screenshots.viewport.verified ? 'VERIFIED' : 'FAILED'} | full: ${meta.screenshots.full_page && meta.screenshots.full_page.verified ? 'VERIFIED' : 'FAILED'} | generic shell: ${meta.generic_shell}`);
        console.log(`  console errors: ${meta.console_errors}; failed requests: ${meta.failed_requests}; states: ${meta.states_captured}`);
      } catch (e) {
        const msg = String(e && e.stack ? e.stack : e);
        console.error(`  FAILED: ${msg}`);
        results.push({ capture_id: cfg.id + '-1440-default-20261121-001', route_id: cfg.id, route: cfg.route, url: cfg.url, failed: true, error: msg });
      }
    }
    await browser.close();
  }

  const summaryPath = path.join(MANIFEST_DIR, 'capture-summary-20261121-desktop.json');
  const previousSummary = fs.existsSync(summaryPath) ? readJson(summaryPath) : null;
  const mergedResults = new Map((previousSummary && previousSummary.results || []).map(m => [m.route_id, m]));
  for (const result of results) mergedResults.set(result.route_id, result);
  const allResults = [...mergedResults.values()];
  writeJson(summaryPath, {
    batch: 'M0.1 desktop 1440x900',
    captured_at: nowIso(),
    playwright_path: PLAYWRIGHT_PATH,
    viewport: VIEWPORT,
    routes_requested: allResults.map(r => r.route_id),
    results: allResults
  });

  const csvRows = [];
  for (const m of allResults) {
    if (m.failed) {
      csvRows.push({ capture_id: m.capture_id, route_id: m.route_id, route: m.route, url: m.url, state: 'default', status: 'FAILED', title: '', body_text_length: '', generic_shell: '', screenshot_path: '', width: '', height: '', bytes: '', sha256: '', notes: m.error });
      continue;
    }
    const base = {
      capture_id: m.capture_id, route_id: m.route_id, route: m.route, url: m.url,
      title: m.title, body_text_length: m.body_text_length, generic_shell: m.generic_shell
    };
    const s = m.screenshots || {};
    const vp = s.viewport || {};
    csvRows.push({
      ...base, state: 'default',
      status: vp.verified ? (m.generic_shell ? 'GENERIC_SHELL' : 'CAPTURED') : 'FAILED',
      screenshot_path: vp.path || '', width: vp.width || '', height: vp.height || '', bytes: vp.bytes || '', sha256: vp.sha256 || '',
      notes: m.screenshot_error || ''
    });
    const fp = s.full_page || {};
    if (fp.path) csvRows.push({
      ...base, state: 'default-fullpage',
      status: fp.verified ? 'CAPTURED' : 'FAILED',
      screenshot_path: fp.path, width: fp.width, height: fp.height, bytes: fp.bytes, sha256: fp.sha256,
      notes: fp.covers_document_height ? 'Covers document height' : 'Check document-height coverage'
    });
    for (const st of (m.states || [])) {
      csvRows.push({
        ...base, state: st.name,
        status: st.screenshot && st.screenshot.verified ? 'CAPTURED' : 'FAILED',
        screenshot_path: st.screenshot ? st.screenshot.path : '', width: st.screenshot ? st.screenshot.width : '', height: st.screenshot ? st.screenshot.height : '', bytes: st.screenshot ? st.screenshot.bytes : '', sha256: st.screenshot ? st.screenshot.sha256 : '',
        notes: st.action_error ? 'action: ' + st.action_error : 'observed_change=' + st.observed_change
      });
    }
  }
  const headers = ['capture_id', 'route_id', 'route', 'url', 'state', 'status', 'title', 'body_text_length', 'generic_shell', 'screenshot_path', 'width', 'height', 'bytes', 'sha256', 'notes'];
  const logPath = path.join(MANIFEST_DIR, 'capture-log-20261121-desktop.csv');
  const previousLog = fs.existsSync(logPath) ? parseCsv(readCsvText(logPath)) : [headers];
  const rowsByKey = new Map();
  for (const row of previousLog.slice(1)) rowsByKey.set(`${row[1]}|${row[4]}`, row);
  for (const row of csvRows) rowsByKey.set(`${row.route_id}|${row.state}`, headers.map(h => row[h] == null ? '' : String(row[h])));

  for (const cfg of ROUTES) {
    const metaPath = path.join(OUT_ROOT, cfg.dir, '1440x900', 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = readJson(metaPath);
    const statesDir = path.join(OUT_ROOT, cfg.dir, '1440x900', 'states');
    if (!meta || !fs.existsSync(statesDir)) continue;
    for (const stateDirName of fs.readdirSync(statesDir)) {
      const statePath = path.join(statesDir, stateDirName, 'state.json');
      if (!fs.existsSync(statePath)) continue;
      const state = readJson(statePath);
      const full = state && state.full_page_screenshot;
      if (!full || !full.verified || !full.path) continue;
      const stateName = stateDirName + '-fullpage';
      const row = {
        capture_id: meta.capture_id, route_id: meta.route_id, route: meta.route, url: meta.url,
        state: stateName, status: 'CAPTURED', title: meta.title,
        body_text_length: state.body_text_length, generic_shell: meta.generic_shell,
        screenshot_path: full.path, width: full.width, height: full.height, bytes: full.bytes,
        sha256: full.sha256, notes: 'Full-page screenshot for interaction state ' + stateDirName
      };
      rowsByKey.set(`${row.route_id}|${row.state}`, headers.map(h => row[h] == null ? '' : String(row[h])));
    }
  }
  const csv = [headers.join(',')]
    .concat([...rowsByKey.values()].map(row => row.map(csvEscape).join(',')))
    .join('\r\n') + '\r\n';
  fs.writeFileSync(logPath, csv, 'utf8');
  console.log(`\nWrote ${path.relative(ROOT, summaryPath)}`);
  console.log(`Wrote ${path.relative(ROOT, logPath)}`);

  const failed = results.filter(r =>
    r.failed ||
    !r.screenshots ||
    !r.screenshots.viewport ||
    !r.screenshots.viewport.verified ||
    !r.screenshots.full_page ||
    !r.screenshots.full_page.verified
  );
  process.exitCode = failed.length ? 1 : 0;
})();

