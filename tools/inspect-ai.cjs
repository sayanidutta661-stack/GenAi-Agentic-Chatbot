const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');
const routes = ['https://uptoskills.com/ai-assessment','https://uptoskills.com/ai-resume-builder'];
(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const url of routes) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-IN' });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(()=>{});
    await page.waitForTimeout(2500);
    const d = await page.evaluate(() => {
      const t = e => (e?.innerText || '').replace(/\s+/g,' ').trim();
      return {
        title: document.title,
        h1: [...document.querySelectorAll('h1')].map(e=>t(e)).filter(Boolean),
        details: [...document.querySelectorAll('details')].map(e=>t(e.querySelector('summary')).slice(0,90)),
        tabs: [...document.querySelectorAll('[role=tab]')].map(e=>t(e)),
        buttons: [...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null && t(b)).map(b=>t(b).slice(0,60)).slice(0,40),
        bodyText: t(document.body).length
      };
    });
    console.log('\n===== '+url+' =====');
    console.log(JSON.stringify(d,null,2));
    await ctx.close();
  }
  await browser.close();
})();
