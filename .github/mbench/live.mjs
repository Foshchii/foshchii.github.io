// The live site as a visitor sees it, nothing faked. node live.mjs <phone|computer> [dark|light] [en|uk] [engine] [reduce]
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium,webkit}=rq('playwright-core')
const [size='computer',tone='dark',lang='en',engine='chrome',motion='no-preference']=process.argv.slice(2),[W,H]=size==='phone'?[390,800]:[1440,900],uk=lang==='uk'
await mkdir('shots',{recursive:true});let bad=0,n=0;const ok=(name,yes,got='')=>{n++;if(!yes)bad++;console.log((yes?'PASS  ':'FAIL  ')+name+(yes?'':'   got: '+JSON.stringify(got)?.slice(0,500)))}
const browser=await(engine==='webkit'?webkit.launch():chromium.launch({channel:'chrome'})),ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:size==='phone',colorScheme:tone,reducedMotion:motion,locale:uk?'uk-UA':'en-GB',timezoneId:'Europe/Copenhagen'})
if(uk)await ctx.addInitScript(()=>{localStorage['danskdag.native']??='uk'})
const p=await ctx.newPage(),errors=[],files=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('/motion/'))files.push(r.status()+' '+r.url().split('/').pop())})
// A new version can take a minute to reach the site.
for(let i=0;i<40;i++){const r=await fetch('https://foshchii.com/dansk/?'+Date.now()).then(r=>r.text()).catch(()=>'');if(r.includes('motion/motion.js'))break;console.log('NOTE not there yet',i);await new Promise(r=>setTimeout(r,6000))}
let s=0;const shot=name=>p.screenshot({path:`shots/${size}_${tone}-${lang}-${motion==='reduce'?'less-':''}${name}-${++s}.png`})
await p.goto('https://foshchii.com/dansk/');await p.waitForLoadState('load');await p.waitForTimeout(2500)
console.log('NOTE',await p.evaluate(()=>JSON.stringify({tone:document.documentElement.dataset.tone,lang:document.documentElement.lang,title:document.title})))
const still=motion==='reduce'
// How many dots of the moving layer differ between looks half a second apart.
const moves=async sel=>{const c=p.locator(sel+' canvas.picMove').first();if(!await c.count())return{canvas:0};await c.scrollIntoViewIfNeeded();await p.waitForTimeout(700);return p.evaluate(async sel=>{const c=document.querySelector(sel+' canvas.picMove'),x=c.getContext('2d',{willReadFrequently:true}),get=()=>x.getImageData(0,0,c.width,c.height).data,out=[];let a=get();for(let i=0;i<5;i++){await new Promise(r=>setTimeout(r,500));const b=get();let d=0;for(let j=0;j<a.length;j+=4)if(a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2]||a[j+3]!==b[j+3])d++;out.push(+(400*d/a.length).toFixed(1));a=b}return{canvas:c.width+'x'+c.height,percent:out}},sel)}
const go=async h=>{await p.evaluate(h=>{document.querySelector('dialog[open]')?.close();location.hash=h;scrollTo(0,0)},h);await p.waitForTimeout(3000)}
const places=[['','.map','the island map'],['lillevig','.map','the harbour'],['exams','.scene','the exam castle']]
for(const [h,sel,name] of places){await go(h);const m=await moves(sel);console.log('NOTE',name,JSON.stringify(m));if(still)ok(name+' stays still',!m.canvas,m);else ok(name+' moves',m.canvas&&m.percent.every(x=>x>.3),m);await shot(name.split(' ').pop());await p.waitForTimeout(1200);await shot(name.split(' ').pop())}
await go('');const b=p.locator('.map .picButton');ok('the button is on the map',await b.count()===1);const label=await b.getAttribute('aria-label').catch(()=>null)||await b.getAttribute('title');console.log('NOTE button says',label)
if(still){await b.click();await p.waitForTimeout(3000);const m=await moves('.map');console.log('NOTE after pressing it',JSON.stringify(m));ok('one press on the button starts it',m.canvas&&m.percent.every(x=>x>.3),m);await shot('pressed')}
else{await b.click();await p.waitForTimeout(900);ok('the button stops it',!await p.locator('.map canvas.picMove').count());await p.reload();await p.waitForTimeout(2500);ok('still off after a reload',!await p.locator('.map canvas.picMove').count());await p.locator('.map .picButton').click();await p.waitForTimeout(2500);ok('and starts again',(await moves('.map')).canvas)}
await p.evaluate(()=>mode());await p.waitForTimeout(500);console.log('NOTE settings:',await p.evaluate(()=>document.querySelector('dialog[open]')?.innerText.replace(/\s+/g,' ')));await shot('settings')
console.log('NOTE files',files.join(', '));ok('no page errors',!errors.length,errors)
console.log(`SUMMARY live ${process.argv.slice(2).join(' ')}: ${n-bad} of ${n} passed`);await browser.close();process.exitCode=bad?1:0
