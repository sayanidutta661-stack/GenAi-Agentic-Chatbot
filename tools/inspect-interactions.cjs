const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

const routes = [
  'https://uptoskills.com/',
  'https://uptoskills.com/intern-with-uptoskills',
  'https://uptoskills.com/ai-interview',
  'https://uptoskills.com/homejobs',
  'https://uptoskills.com/jobflow',
  'https://uptoskills.com/login',
  'https://uptoskills.com/register'
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const url of routes) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-IN' });
    const page = await context.newPage();
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
      await page.waitForTimeout(2500);
      const data = await page.evaluate(() => {
        const txt = el => (el?.innerText || '').replace(/\s+/g, ' ').trim();
        const header = document.querySelector('header') || document.querySelector('nav')?.closest('div');
        const navAnchors = header ? [...header.querySelectorAll('a')].map(a => ({ text: txt(a).slice(0, 60), href: a.getAttribute('href'), aria: a.getAttribute('aria-label'), cls: String(a.className).slice(0, 80) })) : [];
        const buttons = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => ({
          text: txt(b).slice(0, 80), aria: b.getAttribute('aria-label'), expanded: b.getAttribute('aria-expanded'), haspopup: b.getAttribute('aria-haspopup'), cls: String(b.className).slice(0, 100), type: b.type
        })).slice(0, 40);
        const tabs = [...document.querySelectorAll('[role="tab"]')].map(t => ({ text: txt(t).slice(0, 60), selected: t.getAttribute('aria-selected') }));
        const details = [...document.querySelectorAll('details')].map(d => ({ summary: txt(d.querySelector('summary')).slice(0, 100), open: d.open }));
        const forms = [...document.querySelectorAll('form')].map(f => ({
          action: f.getAttribute('action'), method: f.getAttribute('method'),
          inputs: [...f.querySelectorAll('input,select,textarea')].map(i => ({ tag: i.tagName, type: i.type, name: i.name, placeholder: i.placeholder, aria: i.getAttribute('aria-label') }))
        }));
        const sections = [...document.querySelectorAll('main section, section')].map(s => ({ heading: txt(s.querySelector('h1,h2,h3'))?.slice(0, 100), id: s.id, cls: String(s.className).slice(0, 100) })).slice(0, 30);
        const navText = header ? txt(header).slice(0, 1000) : '';
        return { title: document.title, navText, navAnchors, buttons, tabs, details, forms, sections };
      });
      console.log('\n===== ' + url + ' =====');
      console.log(JSON.stringify(data, null, 2));
    } catch (e) {
      console.log('\n===== ' + url + ' ERROR: ' + String(e && e.message || e));
    }
    await context.close();
  }
  await browser.close();
})();
