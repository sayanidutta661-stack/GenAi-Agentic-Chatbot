const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

const urls = [
  'https://uptoskills.com/intern-with-uptoskills',
  'https://uptoskills.com/',
  'https://uptoskills.com/ai-interview',
  'https://uptoskills.com/login',
  'https://uptoskills.com/jobdetail/job-59273745'
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const url of urls) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    });
    const page = await context.newPage();
    let navError = null;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(4000);
      const info = await page.evaluate(() => {
        const text = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
        const h1s = [...document.querySelectorAll('h1')].map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
        return {
          title: document.title,
          url: location.href,
          textLength: text.length,
          textSample: text.slice(0, 500),
          h1s: h1s.slice(0, 5),
          rootChildren: document.getElementById('root')?.children.length ?? null,
          bodyHeight: document.body?.scrollHeight ?? null
        };
      });
      console.log(JSON.stringify({ url, navError, ...info }, null, 2));
    } catch (e) {
      console.log(JSON.stringify({ url, navError: String(e && e.message || e) }, null, 2));
    }
    await context.close();
  }
  await browser.close();
})();
