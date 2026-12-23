const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');
(async () => {
 const browser = await chromium.launch({headless:true});
 for (const url of ['https://uptoskills.com/jobflow','https://uptoskills.com/register']) {
  const ctx = await browser.newContext({viewport:{width:1440,height:900},locale:'en-IN'});
  const page = await ctx.newPage();
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForLoadState('networkidle',{timeout:12000}).catch(()=>{});
  await page.waitForTimeout(2500);
  const d = await page.evaluate(() => {
    const norm=s=>(s||'').replace(/\s+/g,' ').trim();
    const vis=el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden';};
    const out=[];
    for (const el of document.querySelectorAll('button,a,summary,div,span,label,li')) {
      if(!vis(el))continue;
      const t=norm(el.innerText);
      if(['Interns','Hiring Flow','Jobs','Read more','Corporate/HR'].includes(t) || (t.includes('Corporate/HR')&&t.length<120)){
        const r=el.getBoundingClientRect();
        out.push({tag:el.tagName,text:t.slice(0,140),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),cls:String(el.className).slice(0,140),aria:el.getAttribute('aria-label')});
      }
    }
    return out.slice(0,40);
  });
  console.log('\n==== '+url+' ====');
  console.log(JSON.stringify(d,null,2));
  await ctx.close();
 }
 await browser.close();
})();
