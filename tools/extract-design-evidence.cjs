#!/usr/bin/env node
// Read-only computed-style evidence for M0.2. No clicks, form entry, login, or screenshots.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'reference/public/_manifest/design-evidence-m0-2-20261121.json');
const BASE = 'https://uptoskills.com';
const EXECUTABLE = process.env.BROWSER_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const VIEWPORTS = [{name:'desktop',width:1440,height:900},{name:'tablet',width:768,height:1024},{name:'mobile',width:390,height:844}];
const ROUTES = [
  {family:'Homepage / marketing',id:'PUB-001',route:'/'},
  {family:'Internship discovery',id:'PUB-006',route:'/intern-with-uptoskills'},
  {family:'Internship detail',id:'PUB-D01',route:'/jobdetail/job-59273745'},
  {family:'AI tools',id:'PUB-026',route:'/ai-interview'},
  {family:'JobFlow',id:'PUB-005',route:'/jobflow'},
  {family:'Auth',id:'PUB-S01',route:'/login'},
  {family:'Auth',id:'PUB-S02',route:'/register'},
  {family:'League / Arena',id:'PUB-011',route:'/leagues'},
  {family:'League / Arena',id:'PUB-019',route:'/arena'},
  {family:'Events',id:'PUB-022',route:'/events'},
  {family:'Blog',id:'PUB-D05',route:'/blog/a-fresh-start-in-harare-inside-india-s-bold-new-squad-changes-for-the-zimbabwe-t20is'},
  {family:'Help',id:'PUB-D04',route:'/help/category/17'},
  {family:'Subscription',id:'PUB-018',route:'/subscription'},
  {family:'Corporate / college',id:'PUB-002',route:'/forcorporate'},
  {family:'Corporate / college',id:'PUB-003',route:'/forcollege'}
];

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:EXECUTABLE});
  const results=[];
  try {
    for(const item of ROUTES) for(const vp of VIEWPORTS){
      const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:1,locale:'en-IN',timezoneId:'Asia/Kolkata'});
      const page=await context.newPage();
      try{
        const response=await page.goto(BASE+item.route,{waitUntil:'domcontentloaded',timeout:45000});
        await page.waitForLoadState('networkidle',{timeout:5000}).catch(()=>{});
        await page.locator('body').waitFor({state:'visible',timeout:12000});
        await page.evaluate(()=>document.fonts?.ready);
        await page.waitForTimeout(350);
        const evidence=await page.evaluate(()=>{
          const norm=e=>(e?.innerText||e?.textContent||'').replace(/\s+/g,' ').trim();
          const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0;};
          const box=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName.toLowerCase(),text:norm(e).slice(0,110),className:typeof e.className==='string'?e.className.slice(0,180):'',rect:{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)},display:s.display,position:s.position,fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,color:s.color,backgroundColor:s.backgroundColor,padding:s.padding,margin:s.margin,gap:s.gap,maxWidth:s.maxWidth,border:s.border,borderRadius:s.borderRadius,boxShadow:s.boxShadow};};
          const header=[...document.querySelectorAll('header,body *')].find(e=>{if(!visible(e))return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return e.tagName==='HEADER'||(['fixed','sticky'].includes(s.position)&&r.top<40&&r.width>innerWidth*.7&&r.height>32&&r.height<220);});
          const h1=[...document.querySelectorAll('h1')].find(visible);
          const logo=[...document.querySelectorAll('img')].find(e=>visible(e)&&(/logo|uptoskills/i.test(e.alt+' '+e.currentSrc+' '+e.className)));
          const headerLinks=header?[...header.querySelectorAll('a,button,[role="button"]')].filter(visible).slice(0,18).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName.toLowerCase(),text:norm(e).slice(0,48),ariaLabel:e.getAttribute('aria-label'),rect:{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)},margin:s.margin,padding:s.padding,gap:s.gap};}):[];
          const navs=[...document.querySelectorAll('nav')].filter(visible).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),children=[...e.querySelectorAll('a,button')].filter(visible).slice(0,16).map(x=>{const b=x.getBoundingClientRect();return {text:norm(x).slice(0,48),x:Math.round(b.x),width:Math.round(b.width),height:Math.round(b.height)};});return {rect:{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)},display:s.display,gap:s.gap,columnGap:s.columnGap,children};});
          const buttons=[...document.querySelectorAll('button,a,[role="button"]')].filter(visible).filter(e=>{const s=getComputedStyle(e),txt=norm(e);return txt.length>0&&txt.length<100&&(e.tagName==='BUTTON'||e.getAttribute('role')==='button'||/rounded|px-[0-9]|bg-|border/.test(String(e.className))||s.backgroundColor!=='rgba(0, 0, 0, 0)');}).slice(0,12).map(box);
          const cards=[...document.querySelectorAll('article,[class*="card"],[class*="Card"],[class*="rounded-lg"],[class*="rounded-xl"],[class*="shadow"]')].filter(visible).filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>=180&&r.height>=90&&norm(e).length>24&&(parseFloat(s.borderRadius)>=8||s.boxShadow!=='none'||e.tagName==='ARTICLE');}).slice(0,10).map(box);
          const containers=[...document.querySelectorAll('main *')].filter(visible).filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>=600&&r.height>=120&&((parseFloat(s.maxWidth)>=700)||/\bcontainer\b|max-w-/.test(String(e.className)));}).slice(0,12).map(box);
          const controls=[...document.querySelectorAll('input,select,textarea')].filter(visible).slice(0,10).map(e=>({tag:e.tagName.toLowerCase(),type:e.type||'',name:e.name||'',placeholder:e.placeholder||'',...box(e)}));
          const gridCandidates=[...document.querySelectorAll('main *')].filter(visible).filter(e=>{const s=getComputedStyle(e);return (s.display==='grid'||s.display==='flex')&&e.children.length>=2;}).slice(0,10).map(e=>{const b=box(e);return {...b,childCount:e.children.length,columns:getComputedStyle(e).gridTemplateColumns};});
          const footer=document.querySelector('footer');
          return {title:document.title,finalUrl:location.href,viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1},body:box(document.body),header:header?box(header):null,headerLinks,logo:logo?{alt:logo.alt,naturalWidth:logo.naturalWidth,naturalHeight:logo.naturalHeight,rect:(()=>{const r=logo.getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)};})()}:null,navs,h1:h1?box(h1):null,buttons,cards,containers,controls,gridCandidates,footer:footer&&visible(footer)?box(footer):null,visibleH1Count:[...document.querySelectorAll('h1')].filter(visible).length};
        });
        const finalPath=new URL(evidence.finalUrl).pathname.replace(/\/$/,'')||'/';
        const status=response?.status()??null;
        const notFound=/\b(page not found|404|not found)\b/i.test(`${evidence.title} ${evidence.h1?.text||''}`);
        const routeMatch=finalPath===(item.route.replace(/\/$/,'')||'/');
        results.push({family:item.family,route_id:item.id,route:item.route,viewport:vp.name,http_status:status,route_match:routeMatch,not_found:notFound,evidence});
        console.log(`${item.id} ${vp.name}: ${routeMatch&&!notFound?'measured':'unverified'} | ${status} | ${evidence.title}`);
      }catch(error){results.push({family:item.family,route_id:item.id,route:item.route,viewport:vp.name,error:String(error?.message||error)});console.error(`FAILED ${item.id} ${vp.name}: ${error.message}`);}
      finally{await context.close();}
    }
  }finally{await browser.close();}
  fs.writeFileSync(OUT,JSON.stringify({generated_at:new Date().toISOString(),method:'public, read-only computed styles; no clicks/forms/authentication; screenshot captures reused from existing evidence',browser:'installed Chrome via Playwright',viewports:VIEWPORTS,routes:results},null,2)+'\n','utf8');
  console.log(`Wrote ${path.relative(ROOT,OUT)} (${results.length} measurements)`);
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
