// Lanterns of Lillevig pilot in real Chrome: every lesson, finale and story is played through the page's own controls.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core'),axe=await readFile(rq.resolve('axe-core/axe.min.js'),'utf8')
const root=path.resolve(process.argv[2]),part=process.argv[3]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/lillevig/'
const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})
const data=JSON.parse(await readFile(path.join(root,'dansk/lillevig/src/content.json'),'utf8'));let fails=0;const results=[]
async function open(url=U,{w=390,h=844,init,motion='no-preference',abort}={}){const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<700,isMobile:w<700,reducedMotion:motion,timezoneId:'Europe/Copenhagen'});if(init)await ctx.addInitScript(init)
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base)||/^(data|blob):/.test(u))return abort?.test(u)?r.abort():r.continue();out.push(u);return r.abort()});const out=[];const page=await ctx.newPage();page.out=out;page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));await page.goto(url);return page}
const t=async(name,f)=>{try{await f();results.push('PASS  '+name)}catch(e){fails++;results.push('FAIL  '+name+'  '+String(e.message).replace(/\s+/g,' ').slice(0,500))}for(const c of browser.contexts())await c.close()}
const go=(page,h)=>page.evaluate(h=>{location.hash=h},h).then(()=>page.waitForTimeout(30))
async function answer(page,x,wrong=false){ // through the visible controls
 const q=page.locator('#quest');const c=s=>q.locator(`[data-do="${s}"]`)
 if(x.kind==='choice'){await q.getByRole('button',{name:wrong?x.options[(x.answer+1)%x.options.length]:x.options[x.answer]}).click()}
 if(x.kind==='basket')for(let i=0;i<x.items.length;i++)for(let n=0;n<(wrong?0:x.answer[i]);n++)await q.locator(`[data-do="addFood"][data-x="${i}"]`).click()
 if(x.kind==='tiles')for(const i of (wrong?x.answer.map((_,i)=>i).reverse():x.answer.map((_,i)=>i)))await q.locator(`[data-do="placeWord"][data-x="${i}"]`).click()
 if(x.kind==='clock'){let d=x.answer-x.initial;const step=async(n,k)=>{for(let i=0;i<Math.abs(k);i++)await q.locator(`[data-do="time"][data-x="${Math.sign(k)*n}"]`).click()};if(!wrong){await step(60,Math.trunc(d/60));await step(15,(d%60)/15)}}
 if(x.kind==='walk')for(const k of wrong?[]:x.answer)await q.locator(`[data-do="step"][data-x="${k}"]`).click()
 await c('check').click()}
const passed=page=>page.locator('#quest .completed').count()
const jobs={
 async lessons(){await t('All 72 lessons: wrong answer refused, right answer accepted',async()=>{const page=await open();for(const s of data.signals){const x=s.task;await go(page,'bottles/'+s.id);const trivial=x.kind==='clock'&&x.initial===x.answer;assert.equal(trivial,false,s.id+' starts solved');await answer(page,x,true);assert.equal(await passed(page),0,s.id+' accepted a wrong answer');
   if(x.kind==='tiles')for(let i=0;i<x.answer.length;i++)await page.locator('#quest [data-do="removeWord"]').first().click()
   await answer(page,x);assert.equal(await passed(page),1,s.id+' refused the right answer')}
  const st=await page.evaluate(()=>JSON.parse(localStorage['lillevig.independent.v1']));assert.equal(Object.keys(st.signals).length,72);assert.deepEqual(page.errors,[]);assert.deepEqual(page.out,[]);await go(page,'bottles');assert.match(await page.textContent('main'),/72 of 72 replies/)})},
 async finales(){await t('All 24 finales and 72 plot twists',async()=>{const page=await open();for(const b of data.bottles){await go(page,'bottles/'+b.id);await answer(page,b.task);assert.equal(await passed(page),1,b.id)}
   assert.match(await page.textContent('#quest'),/Back to the harbour/);await page.locator('#quest [data-do="home"]').click();await page.waitForSelector('.map')
   for(const s of data.signals){await go(page,'twist/'+s.id);assert.ok((await page.textContent('main')).includes(s.twist.brief),s.id)}
   await page.locator('main details').first().locator('summary').click();await page.locator('textarea').fill('Mit svar her');assert.match(await page.textContent('main'),/3 words/);await page.reload();assert.equal(await page.locator('textarea').inputValue(),'Mit svar her')
   assert.deepEqual(page.errors,[]);assert.deepEqual(page.out,[])})},
 async stories(){await t('All 4 stories, both endings, encore and pairs',async()=>{const page=await open();for(const s of data.stories){await go(page,'play/'+s.id);await answer(page,s.intro);await page.click('#quest [data-do="advance"]');for(const [i,p] of s.paths.entries()){if(i===0)await page.click('#quest [data-do="branch"][data-x="0"]');else await page.click('#quest [data-do="alternate"]');for(const x of p.tasks){await answer(page,x);assert.equal(await passed(page),1,x.id);await page.click('#quest [data-do="advance"]')}assert.ok((await page.textContent('#quest')).includes(p.ending),p.id)}}
   assert.equal(await page.textContent('#nLit'),'8 / 8');for(const p of data.stories.flatMap(s=>s.paths)){await go(page,'encore/'+p.id);await answer(page,p.echo);assert.equal(await passed(page),1,p.echo.id)}
   await go(page,'pairs');const ph=await page.evaluate(()=>[...document.querySelectorAll('[data-do=pair]')].map(b=>b.dataset.x).filter(x=>x[0]==='a').map(x=>x.slice(1)));for(const k of ph){await page.click(`[data-do=pair][data-x="a${k}"]`);await page.click(`[data-do=pair][data-x="b${k}"]`)}assert.match(await page.textContent('main'),/4 of 4 paired/)
   await page.reload();assert.equal(await page.textContent('#nLit'),'8 / 8');assert.deepEqual(page.errors,[]);assert.deepEqual(page.out,[])})},
 async page(){
  for(const w of [320,390,1280])await t(`Layout and accessibility at ${w}px`,async()=>{const page=await open(U,{w,h:800});for(const h of ['play','bottles','bottles/l11','bottles/l05','bottles/l07','bottles/l14','twist/l20','album','pairs']){await go(page,h);await page.waitForTimeout(350);const s=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);assert.ok(s[0]<=s[1],h+' scrolls sideways '+s)
    await page.evaluate(axe);const v=await page.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(x=>x.id+': '+x.nodes.slice(0,2).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' | '))));assert.deepEqual(v,[],h+' '+v)}
    await go(page,'play');await page.screenshot({path:`shots/after-lillevig-${w}.png`});await go(page,'bottles/l10');await page.screenshot({path:`shots/after-lillevig-lesson-${w}.png`})
    if(w===390){await go(page,'nonsense/x');assert.ok(await page.locator('.map').count());for(const gone of ['post','lab','guide'])await go(page,gone);assert.ok(await page.locator('.map').count());assert.deepEqual(page.errors,[]);assert.match(await page.textContent('footer'),/not yet checked by a teacher/);await page.click('nav a[href="../"]');await page.waitForURL(base+'/dansk/')}})
  await t('Opens from Conversation quests, and Danskdag keeps its own progress',async()=>{const page=await open(base+'/dansk/');await page.waitForTimeout(500);await page.evaluate(()=>{db.keepMe=1;save?.();localStorage.probe='x'});const before=await page.evaluate(()=>localStorage['danskdag.v2']);await page.evaluate(()=>talkHub());await page.click('a[href="lillevig/"]');await page.waitForURL(U);await go(page,'bottles/l02');await answer(page,data.signals[1].task)
    await page.click('#preferences');await page.click('[data-do=askReset]');await page.click('[data-do=reset]');const after=await page.evaluate(()=>[localStorage['danskdag.v2'],localStorage.probe]);assert.equal(after[0],before);assert.equal(after[1],'x');await page.goBack();await page.waitForTimeout(300);assert.deepEqual(page.errors,[])})
  await t('Keyboard alone finishes a lesson',async()=>{const page=await open(U+'#bottles/l02',{w:1280,h:800});const x=data.signals[1].task;const hit=async re=>{for(let i=0;i<30;i++){if(re.test(await page.evaluate(()=>document.activeElement.textContent)))return;await page.keyboard.press('Tab')}throw Error('not reached '+re)};await hit(new RegExp(x.options[x.answer].replace('.','\\.')));await page.keyboard.press('Enter');await hit(/Send reply/);await page.keyboard.press('Enter');assert.equal(await passed(page),1);assert.equal(await page.evaluate(()=>document.activeElement.id),'qt')})
  await t('Sound plays, and a missing recording shows the words',async()=>{let page=await open(U+'#bottles/l02');await page.click('#quest [data-do=audio]');await page.waitForTimeout(700);assert.equal(await page.getAttribute('#quest [data-do=audio]','aria-pressed'),'true');await page.waitForFunction(()=>document.querySelector('#quest [data-do=audio]').getAttribute('aria-pressed')==='false',null,{timeout:9000});page=await open(U+'#bottles/l02',{abort:/\.mp3/});await page.click('#quest [data-do=audio]');await page.waitForSelector('.audioerror:not([hidden])')})
  await t('Blocked storage: a clear note, and the game still works',async()=>{const page=await open(U+'#bottles/l02',{init:()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}})});assert.match(await page.textContent('#warning'),/Storage is off/);await answer(page,data.signals[1].task);assert.equal(await passed(page),1);assert.deepEqual(page.errors,[])})
  await t('Damaged saved play is kept, not overwritten',async()=>{const page=await open(U,{init:()=>{localStorage['lillevig.independent.v1']??='{"version":9}'}});assert.match(await page.textContent('#warning'),/won’t be overwritten/);await go(page,'bottles/l02');await answer(page,data.signals[1].task);assert.equal(await page.evaluate(()=>localStorage['lillevig.independent.v1']),'{"version":9}')})
  await t('Reduced motion stops the animations',async()=>{const page=await open(U,{motion:'reduce'});await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&(a.effect.getTiming().duration>50)).length),0)})
 }}
await jobs[part]();console.log(results.join('\n'));console.log(`lillevig ${part}: ${results.length-fails} passed, ${fails} failed`);await browser.close();server.close();process.exitCode=fails?1:0
