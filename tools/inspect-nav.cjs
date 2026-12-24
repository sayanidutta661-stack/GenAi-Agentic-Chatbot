const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const url of ['https://uptoskills.com/', 'https://uptoskills.com/intern-with-uptoskills']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-IN' });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(2500);
    const data = await page.evaluate(() => {
      const txt = el => (el?.innerText || '').replace(/\s+/g, ' ').trim();
      const hits = [];
      for (const el of document.querySelectorAll('button,a,div,span')) {
        const t = txt(el);
        if (['Our Products', 'Discover', 'Jobs & Internships', 'Leagues', 'Support', 'For Enterprise'].includes(t)) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const chain = [];
            let p = el;
            for (let i = 0; i < 4 && p; i++, p = p.parentElement) {
              chain.push({ tag: p.tagName, cls: String(p.className).slice(0, 120), id: p.id });
            }
            hits.push({ tag: el.tagName, text: t, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cls: String(el.className).slice(0, 120), chain });
          }
        }
      }
      const fixed = [...document.querySelectorAll('body *')].filter(el => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (s.position === 'fixed' || s.position === 'sticky') && r.top < 120 && r.height > 40 && r.width > 500;
      }).slice(0, 10).map(el => ({ tag: el.tagName, cls: String(el.className).slice(0, 140), top: Math.round(el.getBoundingClientRect().top), h: Math.round(el.getBoundingClientRect().height) }));
      return { hits: hits.slice(0, 30), fixed };
    });
    console.log('\n===== ' + url + ' =====');
    console.log(JSON.stringify(data, null, 2));
    await context.close();
  }
  await browser.close();
})();
