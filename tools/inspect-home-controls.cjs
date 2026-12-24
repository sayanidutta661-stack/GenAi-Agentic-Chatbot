const { chromium } = require('C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');
(async () => {
 const browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-IN'});
 const page=await ctx.newPage();
 await page.goto('https://uptoskills.com/',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForLoadState('networkidle',{timeout:12000}).catch(()=>{});
 await page.waitForTimeout(3000);
 const d=await page.evaluate(()=>{
  const norm=s=>(s||'').replace(/\s+/g,' ').trim();
  const vis=el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden';};
  return {
   leftButtons:[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return vis(b)&&r.left<80&&r.top<900;}).map(b=>{const r=b.getBoundingClientRect();return {text:norm(b.innerText),aria:b.getAttribute('aria-label'),title:b.getAttribute('title'),cls:String(b.className).slice(0,160),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};}),
   cookieButtons:[...document.querySelectorAll('button')].filter(b=>vis(b)&&['Accept','Decline'].includes(norm(b.innerText))).map(b=>{const r=b.getBoundingClientRect();return {text:norm(b.innerText),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),cls:String(b.className).slice(0,120)};}),
   leftRail:[...document.querySelectorAll('body div')].filter(el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return (cs.position==='fixed'||cs.position==='sticky')&&r.left===0&&r.width<100&&r.height>400;}).slice(0,5).map(el=>{const r=el.getBoundingClientRect();return {cls:String(el.className).slice(0,200),w:Math.round(r.width),h:Math.round(r.height),text:norm(el.innerText).slice(0,300)};})
  };
 });
 console.log(JSON.stringify(d,null,2));
 await ctx.close(); await browser.close();
})();
