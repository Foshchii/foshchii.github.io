// Every screen and window at one width: wider than the screen, broken or cut words, and a picture of each.
// NATIVE=uk node layout.mjs <site folder> <width>:<part>/<parts>[:dark]
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {NATIVE,serve,choose,english} from './native.mjs'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core'),root=path.resolve(process.argv[2]),[width,share='0/1',tone='light']=process.argv[3].split(':'),[part,parts]=share.split('/').map(Number),W=+width
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(serve(p,b))}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const U='http://127.0.0.1:'+server.address().port+'/dansk/'
const browser=await chromium.launch({channel:'chrome'}),day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE',{timeZone:'Europe/Copenhagen'})}
const due=(n,d,seen)=>({n,due:day(d),seen:day(seen),first:day(seen-3),recalled:false}),L=NATIVE||'en'
const practised={runs:{},wins:{2:true},draft:{},history:[],errors:{},mastered:{'0:4':1,'0:42':1},course:{done:{0:1,1:1,2:1,3:1},steps:{4:6},tests:{0:6},last:4,missed:{'4:2':true}},activity:{[day(-1)]:['study:4:5','play:l04']},convo:{solved:{'3-0':true},retry:{},steps:{3:1},last:3},lillevig:{pilot:true,at:'ferry',ears:false,pairs:1,lit:{band:due(0,0,-1),sail:due(1,2,-1)},signals:{l01:due(0,-1,-2),l02:due(0,0,-1)},bottles:{t01:{helped:false}},rounds:{},partial:{}},
 liv:{last:day(0),days:{[day(-3)]:{'Danish word order':[4,1],'Danish values':[1,1]},[day(0)]:{'Danish word order':[0,1]}},log:[[day(-3),'coach:9',true],[day(-3),'coach:3',false],[day(-3),'civic:2',false,1],[day(0),'form:19',false,0]]},formScores:{19:false},vocabulary:{[L+':hus']:{word:'hus',lang:L,meaning:NATIVE?'будинок':'house',level:0,date:day(-2),added:Date.now()}}}
const PLACES=['','course','course/3','grammar','placement','placement/test',['placement','placement-step',()=>document.querySelector('.stepBar .primary').click()],['placement','placement-done',()=>{document.querySelector('#levelTest > button').click()}],'lesson/1','lesson/5','lesson/30','lesson/1/practice','lesson/5/practice','lesson/5/practice/3','lesson/30/practice','lesson/60/practice','lesson/5/writing','chapter/1','conversations','conversations/2','conversations/7','quest/affairs','quest/words','quest/reading','quest/oral','quest/pd3','words','vocabulary','exams','review','progress','attempts','round/weak','reading','coach','round','round/values','civics','practice','forms','proofreading','values','values/202411','values/202305/test','daily','resources','topics','residence','citizenship','papers','oral','dates','dates-pd3','dates-residence','may2025','chart','writing','traffic','possessives','indirect','lillevig','lillevig/bakery','lillevig/l01','lillevig/l07','lillevig/l14','lillevig/l20','lillevig/t04','lillevig/pairs','lillevig/radio','lillevig/garden','login',
 ['','settings',()=>mode()],['','question',()=>nativeAsk?.(account)],['','offer',()=>{sessionStorage.removeItem('danskdag.asGuest');offerLogin()}],['lesson/5/practice','liv',()=>document.querySelector('#livHead').click()],['lesson/2/practice','askai',()=>document.querySelector('main .askNow').click()],['lesson/2/practice','skills',()=>miniTest('lesson',1)],['exams','paper',()=>exam(7)],['exams','paper-citizen',()=>exam(10)],['progress','week',()=>document.querySelector('main .compact:not(.primary)')?.click()],['','loading',()=>{connecting=true;state('Loading…')}],['','account',()=>{user={id:'u',email:'a.rather.long.address@example-company.com'};state('Saved on this device · not synced');account()}],['lillevig/t04','bag',()=>document.querySelector('.lvTray button,[aria-label*=bolle]')?.click()],['','toast',()=>toast(NaN?'':'Your login has ended. Log in again to sync your progress and use the AI. Your answers wait on this device.')]]
let bad=0,n=0
const work=PLACES.filter((_,i)=>i%parts===part)
async function one(place){
 const [hash,name,act]=Array.isArray(place)?place:[place,(place||'map').replace(/\//g,'_')]
 const ctx=await browser.newContext({viewport:{width:W,height:W<700?700:W<1000?1100:800},isMobile:W<700,hasTouch:W<1000,colorScheme:tone,timezoneId:'Europe/Copenhagen',locale:'en-GB',reducedMotion:'no-preference'});await english(null,ctx);await choose(ctx)
 await ctx.addInitScript(s=>{sessionStorage['danskdag.asGuest']??='1';localStorage['danskdag.v2']??=JSON.stringify(s)},practised);await ctx.route('**/*',r=>r.request().url().startsWith(U.slice(0,-7))?r.continue():r.abort())
 const p=await ctx.newPage(),say=(...a)=>console.log('['+W+' '+name+']',...a);p.on('pageerror',e=>{bad++;say('PAGE ERROR',e.message)})
 try{await p.goto(U+(hash?'#'+hash:''));await p.waitForTimeout(800);if(act){await p.evaluate(act);await p.waitForTimeout(450)}
  n++;for(const x of await p.evaluate(()=>__layout())){bad++;say(x)}
  if(NATIVE){const lang=await p.evaluate(()=>document.documentElement.lang);if(lang!==NATIVE){bad++;say('page language is',lang)}}
  await p.screenshot({path:`shots/${W}${tone==='dark'?'d':''}_${name}.png`});if(W===320||W===1280)await p.screenshot({path:`shots/${W}${tone==='dark'?'d':''}_${name}-full.png`,fullPage:true})}catch(e){bad++;say('STOPPED',e.message.slice(0,200))}
 await ctx.close()}
await Promise.all([0,1,2,3].map(async()=>{while(work.length)await one(work.shift())}))
console.log('SUMMARY',L,W,tone,n,'screens,',bad,'remarks');await browser.close();server.close()
