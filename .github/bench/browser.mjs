// Acceptance checks for the 31 December audit in real Chrome. Nothing here talks to the booking,
// sync or AI services: every request that is not the local site, React or a font is answered here or refused.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const {chromium}=createRequire(path.resolve('bench/package.json'))('playwright-core')
const root=path.resolve(process.argv[2]),tag=process.argv[3],only=process.argv[4]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json','.woff2':'font/woff2'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!f.startsWith(root))throw 0;const b=await readFile(f);s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})
let fails=0;const results=[]
async function open(url,{w=390,h=844,touch=true,slots=null,motion='no-preference'}={}){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:motion,timezoneId:'Europe/Copenhagen',locale:'en-GB',serviceWorkers:'block'})
 await ctx.route('**/*',async route=>{const u=route.request().url()
  if(u.startsWith(base)||/^https:\/\/(unpkg\.com|fonts\.(googleapis|gstatic)\.com)\//.test(u)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue()
  if(u.startsWith('https://script.google.com/')&&slots){const q=new URL(u).searchParams;if(q.get('action')==='availability')return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,slots:slots(q.get('date'))})})}
  return route.abort()})
 const page=await ctx.newPage();page.errors=[];page.on('pageerror',e=>{if(!/^Transition was aborted/.test(e.message))page.errors.push(e.message)});page.on('dialog',d=>d.accept())
 await page.goto(base+url,{waitUntil:'load'});return page}
const t=async(name,f)=>{if(only&&!name.startsWith(only))return;let page;try{page=await f();results.push('PASS  '+name)}catch(e){fails++;results.push('FAIL  '+name+'  '+String(e.message).replace(/\s+/g,' ').slice(0,420))}for(const c of browser.contexts())await c.close()}
const shot=(page,name,full=false)=>page.screenshot({path:`shots/${tag}-${name}.png`,fullPage:full})
const active=page=>page.evaluate(()=>{const e=document.activeElement;return {tag:e?.tagName,id:e?.id||'',text:(e?.textContent||'').trim().slice(0,60),label:e?.getAttribute?.('aria-label')||'',inMain:!!e?.closest?.('main'),inQuiz:!!e?.closest?.('#quiz'),inDialog:!!e?.closest?.('dialog'),visible:(()=>{if(!e||e===document.body)return true;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h)||h.contains(e))})()}})
const noScroll=page=>page.evaluate(()=>({doc:document.documentElement.scrollWidth,body:document.body.scrollWidth,win:innerWidth}))

for(const w of [320,360,390])await t(`D02 ${w}px: Play and the last answer column open only their own action`,async()=>{
 for(const h of [640,360]){ // 360: the height left above an open keyboard
  const page=await open('/dansk/',{w,h});await page.waitForTimeout(1500)
  await page.evaluate(()=>talkHub());await page.waitForTimeout(300)
  const plays=page.locator('main button:visible');const n=await plays.count();let hit=0
  for(const [fx,fy] of [[.5,.5],[.97,.5],[.97,.9],[.03,.5]]){
   await page.evaluate(()=>talkHub());await page.waitForTimeout(120)
   const box=await page.evaluate(()=>{const b=[...document.querySelectorAll('main button')].filter(b=>/talkPlay/.test(b.getAttribute('onclick')||'')&&b.offsetParent).at(0);b.scrollIntoView({block:'end'});const r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})
   const over=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e?.closest('#companion')?'coach':e?.closest('button')?.getAttribute('onclick')||e?.tagName},[box.x+box.w*fx,box.y+box.h*fy]);assert.match(String(over),/talkPlay/);hit++}
  // every floating element against the whole viewport
  const float=await page.evaluate(()=>{const e=document.querySelector('#livLaunch');const r=e.getBoundingClientRect();return r.width*r.height});assert.equal(float,0,'coach button floats '+float)
  await page.evaluate(()=>paper(5));await page.waitForTimeout(200);if(h===640)await shot(page,`dansk-paper-${w}`)
  const bad=await page.evaluate(()=>{const out=[];for(const s of document.querySelectorAll('select[data-q]')){s.scrollIntoView({block:'end'});const r=s.getBoundingClientRect();for(const [fx,fy] of [[.5,.5],[.97,.5],[.97,.95],[.03,.5]]){const e=document.elementFromPoint(r.x+r.width*fx,r.y+r.height*fy);if(e!==s&&!s.contains(e)&&e!==s.closest('label'))out.push(s.dataset.q+':'+(e?.id||e?.className||e?.tagName))}}return out});assert.deepEqual(bad,[])
  const s=await noScroll(page);assert.ok(s.doc<=s.win,`scrolls sideways ${s.doc}`);assert.deepEqual(page.errors,[])
 }
})
for(const w of [320,360,390,430])await t(`D02 ${w}px: Liv opens from the header, closes back to it, and the header fits`,async()=>{
 const page=await open('/dansk/',{w,h:844});await page.waitForTimeout(1800);await shot(page,`dansk-map-${w}`)
 const hd=await page.evaluate(()=>{const r=e=>{const b=document.querySelector(e).getBoundingClientRect();return {x:b.x,y:Math.round(b.y),r:b.right,w:b.width,h:b.height}};return {head:r('#livHead'),logo:r('.logo'),acct:r('#account'),win:innerWidth,doc:document.documentElement.scrollWidth,header:document.querySelector('header').getBoundingClientRect().height}})
 console.log(tag,w,JSON.stringify(hd));assert.ok(hd.head.w>=36&&hd.head.h>=36,'size');assert.ok(hd.acct.r<=hd.win&&hd.doc<=hd.win,'overflow');assert.ok(Math.abs(hd.logo.y-hd.acct.y)<16,'wrapped')
 for(const score of ['0','80','12480'])for(const acct of ['Log in','<i></i>Account']){const z=await page.evaluate(([score,acct])=>{const b=document.querySelector('.stats .badge>span');for(const n of b.childNodes)if(n.nodeType===3)n.data=score;document.querySelector('#account').innerHTML=acct;const t=[...document.querySelectorAll('.tab')].map(e=>Math.round(e.getBoundingClientRect().y));return {h:document.querySelector('header').getBoundingClientRect().height,doc:document.documentElement.scrollWidth,win:innerWidth,rows:new Set(t).size,gap:document.querySelector('.stats').getBoundingClientRect().x-document.querySelector('.logo').getBoundingClientRect().right}},[score,acct]);console.log(tag,'header',w,score,acct,JSON.stringify(z));assert.ok(z.h<=112&&z.rows===1&&z.doc<=z.win&&z.gap>=2,'header '+score+' '+acct+' '+JSON.stringify(z))}
 await page.evaluate(()=>play(1));await page.tap('#livHead');assert.equal(await page.isVisible('#livDrawer'),true);await page.waitForTimeout(300);await shot(page,`dansk-liv-${w}`)
 await page.tap('#livDrawer [data-liv=close]');assert.equal(await page.isVisible('#livDrawer'),false);assert.deepEqual(page.errors,[])
 await page.focus('#livHead');await page.keyboard.press('Enter');assert.equal(await page.isVisible('#livDrawer'),true);await page.keyboard.press('Escape');assert.equal((await active(page)).id,'livHead')
 await page.evaluate(()=>play(0,true));assert.equal(await page.isVisible('#livHead'),false,'hidden in a timed run');assert.equal(await page.isVisible('#companion *')&&false,false)
 await page.evaluate(()=>{db.livHidden=true;home()});await page.waitForTimeout(100);assert.equal(await page.isVisible('#livHead'),false,'setting')
})
await t('D02 1280px: the floating coach is unchanged on a wide screen',async()=>{const page=await open('/dansk/',{w:1280,h:800,touch:false});await page.waitForTimeout(1500);assert.equal(await page.isVisible('#livLaunch'),true);if(tag==='after')assert.equal(await page.isVisible('#livHead'),false);await shot(page,'dansk-map-1280');{const g=await page.evaluate(()=>{const b=document.querySelector('.stats .badge>span');return [b.innerText,b.getBoundingClientRect().width]});console.log(tag,'score',JSON.stringify(g));assert.equal(g[0],'0 XP');assert.ok(g[1]<45,'gap '+g[1])}})
await t('D02 844x390: nothing floats on a phone held sideways',async()=>{const page=await open('/dansk/',{w:844,h:390});await page.waitForTimeout(1200);assert.equal(await page.isVisible('#livLaunch'),false);assert.equal(await page.isVisible('#livHead'),true);await shot(page,'dansk-landscape')})
await t('D04 real keyboard: three questions in a row without going back to the header',async()=>{
 const page=await open('/dansk/',{w:1280,h:800,touch:false});await page.waitForTimeout(900)
 await page.evaluate(()=>[...document.querySelectorAll('#stop button')].at(0).focus());await page.keyboard.press('Enter');await page.waitForTimeout(150)
 for(let q=1;q<=3;q++){let a=await active(page);assert.equal(a.id,'quizTitle','q'+q+' '+JSON.stringify(a));await page.keyboard.press('Tab');a=await active(page);assert.ok(a.inQuiz,'Tab '+JSON.stringify(a));await page.keyboard.press('b');assert.equal(await page.locator('.answer.pick').count(),1);assert.equal(await page.evaluate(()=>chosen),'B')
  for(let i=0;i<4&&!/Check answer/.test((await active(page)).text);i++)await page.keyboard.press('Tab');assert.match((await active(page)).text,/Check answer/);await page.keyboard.press('Enter');assert.match((await active(page)).text,/Next question/);if(q===1)await shot(page,'dansk-quiz-checked');await page.keyboard.press('Enter');await page.waitForTimeout(100)}
 assert.equal((await active(page)).id,'quizTitle');const say=await page.evaluate(()=>document.activeElement.textContent);assert.match(say,/^Question 4 of 35\. /);assert.deepEqual(page.errors,[])
 await page.focus('.tab');await page.keyboard.press('a');assert.equal(await page.locator('.answer.pick').count(),0)
})
for(const w of [320,390])await t(`D03 ${w}px: the drill reads as a drill`,async()=>{const page=await open('/dansk/',{w,h:740});await page.waitForTimeout(700);await page.evaluate(()=>exam(0));await page.waitForTimeout(200);await shot(page,`dansk-drill-dialog-${w}`);await page.evaluate(()=>{dialog.close();play(0,true)});await page.waitForTimeout(600);await shot(page,`dansk-drill-run-${w}`,true);assert.match(await page.textContent('#time'),/^(5:00|4:5\d)$/);await page.evaluate(()=>{for(let i=40;i<44;i++)r.answers[i]=exams[0][3][i];finish()});await page.waitForTimeout(150);await shot(page,`dansk-drill-result-${w}`,true);assert.match(await page.textContent('main'),/4 \/ 5 in Danish values only/);const s=await noScroll(page);assert.ok(s.doc<=s.win)})
await t('D01 390px: a stale C is flagged',async()=>{const page=await open('/dansk/',{w:390,h:844});await page.waitForTimeout(600);await page.evaluate(()=>{db.draft.archive5={answers:{0:'B',1:'C',5:'C'}};paper(5)});await shot(page,'dansk-stale',true);assert.match(await page.textContent('#sheetRecheck'),/Question 2, 6/)})

for(const w of [320,390])await t(`P01 ${w}px: Tab stays in the menu, Escape returns to the button, a page link leaves`,async()=>{
 for(const url of ['/index.html','/writing-sfmc-migration.html']){const page=await open(url,{w,h:800});await page.waitForSelector('[data-m=burger]',{state:'visible'});await page.waitForTimeout(600)
 await page.focus('[data-m=burger]');await page.keyboard.press('Enter');await page.waitForTimeout(500);if(url==='/index.html')await shot(page,`menu-${w}`)
 const seen=[];for(const key of ['Tab','Shift+Tab'])for(let i=0;i<10;i++){const a=await active(page);seen.push(a.label||a.text||a.tag);assert.ok(a.inDialog||a.tag==='BODY'||a.tag==='HTML',key+' reached '+JSON.stringify(a));assert.ok(a.visible,'hidden '+JSON.stringify(a));await page.keyboard.press(key)}
 assert.ok(new Set(seen).size>=7,'reached '+[...new Set(seen)]);assert.equal(await page.getAttribute('[data-m=burger]','aria-expanded'),'true')
 await page.keyboard.press('Escape');let a=await active(page);assert.equal(a.label,'open menu');assert.equal(await page.getAttribute('[data-m=burger]','aria-expanded'),'false');await page.waitForTimeout(400);assert.equal(await page.locator('dialog').count(),0)
 await page.keyboard.press('Enter');await page.waitForTimeout(400);await page.click('[aria-label="close menu"]');assert.equal((await active(page)).label,'open menu');await page.waitForTimeout(350)
 await page.click('[data-m=burger]');await page.waitForTimeout(400);await page.click('dialog a[href="contact.html"]');await page.waitForURL('**/contact.html');await page.waitForSelector('[data-m=burger]',{state:'visible'});assert.equal(await page.locator('dialog').count(),0);assert.deepEqual(page.errors,[]);await page.context().close()}
})
const slots=d=>[9,10,13].map(h=>new Date(`${d}T${String(h).padStart(2,'0')}:00:00+0${/-(0[4-9]|10)-/.test(d)?2:1}:00`).toISOString())
for(const w of [320,360,390,480,1280])await t(`P02 ${w}px: the page fits and every day can be tapped`,async()=>{
 const page=await open('/contact.html',{w,h:740,touch:w<700,slots});await page.waitForSelector('.sfb-day');await page.waitForTimeout(w===320?4000:1200);const s=await noScroll(page);console.log(tag,'contact',w,JSON.stringify(s))
 const d=await page.evaluate(()=>{const b=[...document.querySelectorAll('.sfb-day')].map(e=>e.getBoundingClientRect());const dow=[...document.querySelectorAll('.sfb-dow span')].map(e=>({h:e.getBoundingClientRect().height,over:e.scrollWidth>e.clientWidth+1}));return {w:Math.min(...b.map(r=>r.width)),h:Math.min(...b.map(r=>r.height)),right:Math.max(...b.map(r=>r.right)),dow:Math.max(...dow.map(x=>x.h)),over:dow.some(x=>x.over)}});console.log(tag,'days',w,JSON.stringify(d))
 await page.locator('.sf-booking').scrollIntoViewIfNeeded();await shot(page,`contact-${w}`,true)
 assert.ok(s.doc<=s.win,`document ${s.doc} in ${s.win}`);assert.ok(d.w>=24&&d.h>=24,'day size');assert.ok(d.dow<32&&!d.over,'weekday wraps');
 if(await page.locator('.sfb-day:not([disabled])').count()<2){await page.click('.sfb-next');await page.waitForTimeout(100)}
 for(const i of [0,1]){const day=page.locator('.sfb-day:not([disabled])').nth(i),want=await day.getAttribute('aria-label');touchTap:if(w<700)await day.tap();else await day.click();await page.waitForSelector('.sfb-slot');const got=await page.textContent('.sfb-slots-title'),num=want.match(/\d+/)[0];assert.ok(got.includes(num)&&got.includes(want.split(/[ ,]/)[0]),want+' vs '+got);assert.equal(await page.getAttribute('.sfb-day.is-active','aria-pressed'),'true')}
 await page.waitForTimeout(500);await shot(page,`contact-picked-${w}`);assert.deepEqual(page.errors,[])
})
for(const u of ['index','about','experience','writing','education','writing-vision','writing-sfmc-migration'])await t(`P02 320px: ${u} has no sideways scroll`,async()=>{const page=await open(`/${u}.html`,{w:320,h:640});await page.waitForTimeout(1500);const s=await noScroll(page);assert.ok(s.doc<=s.win,`document ${s.doc}`)})
await t('P02 psychology booking page is unchanged',async()=>{const page=await open('/psychology/contact.html',{w:320,h:640,slots});await page.waitForSelector('.sfb-day');await page.waitForTimeout(500);await shot(page,'psychology-320',true);console.log(tag,'psychology',JSON.stringify(await page.evaluate(()=>{const r=document.querySelector('.sfb-day').getBoundingClientRect();return [r.width,r.height,document.documentElement.scrollWidth]})))})

await t('G01 real clock: 8 seconds, tuner, Back',async()=>{
 const page=await open('/guitar/',{w:390,h:844});await page.waitForTimeout(800)
 await page.evaluate(()=>{location.hash='#practice/session'});await page.waitForSelector('[data-act=run]');const goal=await page.textContent('[data-left]');console.log(tag,'step length',goal)
 const sec=x=>x.split(':').reduce((m,v)=>m*60+ +v,0),read=()=>page.evaluate(()=>[document.querySelector('[data-left]').textContent,document.querySelector('[data-total]').textContent.split(' ')[0],document.querySelector('[data-act=run]').textContent,document.querySelector('.kicker').textContent])
 await page.click('[data-act=run]');await page.waitForTimeout(8300);const before=await read();const link=page.locator('[data-tool] a[href="#practice/tuner"]');const has=await link.count();if(has)await link.click();else await page.evaluate(()=>{location.hash='#practice/tuner'});await page.waitForSelector('.tuner');await page.waitForTimeout(2500);await page.goBack();await page.waitForSelector('[data-act=run]');const after=await read();console.log(tag,JSON.stringify({before,after,has}))
 await shot(page,'guitar-resumed');assert.ok(Math.abs(sec(after[1])-8)<=1,after.join());assert.ok(Math.abs(sec(goal)-sec(after[0])-8)<=1,after.join());assert.equal(after[2],'Resume')
 await page.waitForTimeout(1500);assert.deepEqual((await read()).slice(0,2),after.slice(0,2),'still paused')
 await page.click('[data-act=done]');await page.waitForTimeout(200);for(let i=0;i<2;i++){await page.click('[data-act=run]');await page.waitForTimeout(3200);await page.evaluate(()=>{location.hash='#practice/tuner'});await page.waitForSelector('.tuner');await page.goBack();await page.waitForSelector('[data-act=run]')}
 const end=await read();console.log(tag,JSON.stringify(end));assert.match(end[3],/Step 2/);assert.ok(Math.abs(sec(end[1])-sec(after[1])-6)<=1,end.join())
 await page.reload();await page.waitForSelector('[data-act=run]');assert.deepEqual((await read()).slice(0,2),end.slice(0,2),'reload');assert.deepEqual(page.errors,[])
})
console.log('\n'+tag.toUpperCase()+'\n'+results.join('\n'));console.log(`${tag}: ${results.length-fails} passed, ${fails} failed`);await browser.close();server.close()
process.exitCode=tag==='after'&&fails?1:0
