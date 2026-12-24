#!/usr/bin/env node
/**
 * Read-only targeted computed-style evidence for M0.1.
 * Complements capture-public.cjs; opens public pages but never submits or logs in.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'reference', 'public', '_manifest', 'key-styles-20261121-desktop.json');
const VIEWPORT = { width: 1440, height: 900 };

const ROUTES = [
  { id: 'PUB-001', route: '/', dir: '_root', texts: ['Start My Journey', 'Contact Us', 'Explore Pro', 'View All'] },
  { id: 'PUB-006', route: '/intern-with-uptoskills', dir: 'intern-with-uptoskills', texts: ['See Open Positions', 'Go to the Intern Portal', 'Show more positions'] },
  { id: 'PUB-026', route: '/ai-interview', dir: 'ai-interview', texts: ['Start your free interview', 'Start your free test', 'See how it works', 'Start free'] },
  { id: 'PUB-028', route: '/ai-resume-builder', dir: 'ai-resume-builder', texts: ['Build my resume', 'See Pro features', 'Start building'] },
  { id: 'PUB-S01', route: '/login', dir: 'login', texts: ['Login', 'Sign In'] },
  { id: 'PUB-D01', route: '/jobdetail/job-59273745', dir: '_dynamic/jobdetail/job-id', texts: ['Apply Now', 'Apply now', 'Read more'] }
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const output = { generated_at: new Date().toISOString(), viewport: VIEWPORT, routes: [] };
  for (const cfg of ROUTES) {
    const context = await browser.newContext({ viewport: VIEWPORT, locale: 'en-IN', timezoneId: 'Asia/Kolkata' });
    const page = await context.newPage();
    const url = 'https://uptoskills.com' + cfg.route;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(2000);
      await page.evaluate(async () => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const max = document.documentElement.scrollHeight;
        for (let y = 0; y < max; y += 700) { window.scrollTo(0, y); await sleep(90); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1200);
      const data = await page.evaluate(({ texts }) => {
        const norm = s => (s || '').replace(/\s+/g, ' ').trim();
        const visible = el => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
        };
        const h1 = [...document.querySelectorAll('h1')].find(visible);
        const h2s = [...document.querySelectorAll('h2')].filter(visible).slice(0, 3);
        const header = [...document.querySelectorAll('body *')].find(el => {
          if (!visible(el)) return false;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return (cs.position === 'fixed' || cs.position === 'sticky') && r.top < 40 && r.height >= 30 && r.height <= 220 && r.width >= 700;
        });
        const footer = document.querySelector('footer');
        const main = document.querySelector('main');
        const keyTexts = [];
        for (const t of texts) {
          for (const el of document.querySelectorAll('button,a')) {
            if (!visible(el) || norm(el.innerText) !== t) continue;
            keyTexts.push(el);
            break;
          }
        }
        const containers = [...document.querySelectorAll('body *')].filter(el => {
          if (!visible(el)) return false;
          const cs = getComputedStyle(el);
          return cs.maxWidth && cs.maxWidth !== 'none' && parseFloat(cs.maxWidth) >= 1000;
        }).slice(0, 400).map(el => ({ el, cs: getComputedStyle(el), r: el.getBoundingClientRect() }));
        const containerWidths = {};
        for (const c of containers) {
          const key = c.cs.maxWidth + '|' + c.cs.paddingLeft + '|' + c.cs.paddingRight + '|' + Math.round(c.r.width);
          containerWidths[key] = (containerWidths[key] || 0) + 1;
        }
        const topContainers = Object.entries(containerWidths).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([key, count]) => ({ key, count }));
        const logo = document.querySelector('header img, a[href="/"] img, img[alt*="UptoSkills"]');
        const themeToggle = [...document.querySelectorAll('button')].find(b => /Dark Mode|Light Mode/.test(norm(b.innerText)));
        const sections = [...document.querySelectorAll('main section, section')].filter(visible).slice(0, 8).map(el => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return { className: String(el.className).slice(0, 180), backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage === 'none' ? 'none' : cs.backgroundImage.slice(0, 300), padding: cs.padding, height: Math.round(r.height), color: cs.color };
        });
        return {
          documentElementClass: document.documentElement.className,
          bodyClass: document.body.className,
          prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
          themeToggleText: themeToggle ? norm(themeToggle.innerText) : null,
          h1: h1 ? { text: norm(h1.innerText).slice(0, 240), className: String(h1.className).slice(0, 220) } : null,
          h2s: h2s.map(h => ({ text: norm(h.innerText).slice(0, 180), className: String(h.className).slice(0, 180) })),
          logo: logo ? { src: logo.currentSrc || logo.src, alt: logo.alt, naturalWidth: logo.naturalWidth, naturalHeight: logo.naturalHeight, className: String(logo.className).slice(0, 160) } : null,
          containers: topContainers,
          sections
        };
      }, { texts: cfg.texts });

      const full = await page.evaluate(({ data }) => {
        const norm = s => (s || '').replace(/\s+/g, ' ').trim();
        const visible = el => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
        };
        const pick = el => {
          if (!el) return null;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return {
            tag: el.tagName.toLowerCase(),
            text: norm(el.innerText).slice(0, 180),
            className: String(el.className).slice(0, 220),
            rect: { x: Math.round(r.x), y: Math.round(r.y + scrollY), width: Math.round(r.width), height: Math.round(r.height) },
            fontFamily: cs.fontFamily,
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            lineHeight: cs.lineHeight,
            letterSpacing: cs.letterSpacing,
            color: cs.color,
            webkitTextFillColor: cs.webkitTextFillColor,
            background: cs.background,
            backgroundColor: cs.backgroundColor,
            backgroundImage: cs.backgroundImage === 'none' ? 'none' : cs.backgroundImage.slice(0, 400),
            backgroundClip: cs.backgroundClip,
            webkitBackgroundClip: cs.webkitBackgroundClip,
            border: cs.border,
            borderRadius: cs.borderRadius,
            padding: cs.padding,
            boxShadow: cs.boxShadow,
            position: cs.position
          };
        };
        const h1 = [...document.querySelectorAll('h1')].find(visible);
        const h2s = [...document.querySelectorAll('h2')].filter(visible).slice(0, 3);
        const header = [...document.querySelectorAll('body *')].find(el => {
          if (!visible(el)) return false;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return (cs.position === 'fixed' || cs.position === 'sticky') && r.top < 40 && r.height >= 30 && r.height <= 220 && r.width >= 700;
        });
        const footer = document.querySelector('footer');
        const keyTexts = [];
        for (const t of data.texts) {
          for (const el of document.querySelectorAll('button,a')) {
            if (!visible(el) || norm(el.innerText) !== t) continue;
            keyTexts.push({ requested: t, style: pick(el) });
            break;
          }
        }
        return { h1: pick(h1), h2s: h2s.map(pick), header: pick(header), footer: pick(footer), keyTexts };
      }, { data: { texts: cfg.texts } });

      output.routes.push({ id: cfg.id, route: cfg.route, url, ...data, styles: full });
      console.log(cfg.id + ' extracted');
    } catch (e) {
      output.routes.push({ id: cfg.id, route: cfg.route, url, error: String(e && e.message || e) });
      console.log(cfg.id + ' ERROR ' + String(e && e.message || e));
    }
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify(output, null, 2), 'utf8');
  console.log('Wrote ' + path.relative(ROOT, OUT));
})();
