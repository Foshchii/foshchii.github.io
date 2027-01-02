// "Press everything": opens every screen and window, as a guest, a member and the owner, presses each button, link and
// box the way a person would, and looks at the screen before and after. A press must visibly do something within a second.
// node press.mjs <site folder> <who>:<part>/<parts> [minutes]       who = new, practised, desk (practised, computer), member, owner
// Everything a server would say is made up here. No real account, invitation or AI request is used.
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {NATIVE,serve,choose,english} from './native.mjs'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core')
const root=path.resolve(process.argv[2]),[who,share='0/1']=process.argv[3].split(':'),[part,parts]=share.split('/').map(Number),MIN=+process.argv[4]||9
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const files=new Map(),server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!files.has(f))files.set(f,await readFile(f));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(serve(p,files.get(f)))}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/'
const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})
const sdk=await(await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js')).text()
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE',{timeZone:'Europe/Copenhagen'})}
const due=(n,d,seen)=>({n,due:day(d),seen:day(seen),first:day(seen-3),recalled:false})
const practised={runs:{},wins:{},draft:{},history:[],errors:{},mastered:{'0:4':1,'0:42':1},course:{done:{0:1,1:1,2:1,3:1},steps:{4:6},tests:{0:6},last:4,missed:{}},activity:{[day(-1)]:['study:4:5','play:l04'],[day(-2)]:['study:3:1']},convo:{solved:{'3-0':true},retry:{},steps:{3:1},last:3},lillevig:{pilot:true,at:'ferry',ears:false,pairs:1,lit:{band:due(0,0,-1),sail:due(1,2,-1)},signals:{l01:due(0,-1,-2),l02:due(0,0,-1),l03:due(1,2,-1),l04:due(0,0,-1)},bottles:{t01:{helped:false}},rounds:{},partial:{}},
 liv:{last:day(0),days:{[day(-3)]:{'Danish word order':[4,1],'Danish values':[1,1]},[day(0)]:{'Danish word order':[0,1]}},log:[[day(-3),'coach:9',true],[day(-3),'coach:3',false],[day(-3),'civic:2',false,1],[day(-3),'civic:1',true],[day(0),'form:19',false,0]]},formScores:{19:false},vocabulary:{'en:hus':{word:'hus',lang:'en',meaning:'house',level:0,date:day(-2),added:Date.now()-3*864e5},'en:bil':{word:'bil',lang:'en',meaning:'car',level:0,date:day(-1),added:Date.now()-3*864e5}}}
const account=who==='member'||who==='owner',wide=who==='desk'
// --- the made-up server
const token=[{alg:'HS256'},{sub:'u1',exp:4102444800}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64').replace(/=/g,'')).join('.')+'.x'
const learner={id:'u1',email:'learner@example.com',aud:'authenticated'}
const session={access_token:token,refresh_token:'r',token_type:'bearer',expires_in:9e6,expires_at:4102444800,user:learner}
function reply(url,method,body){
 if(url.includes('/rpc/danskdag_access')){const a=body?.p_action;if(a==='ticket')return {member:true,ticket:'t'};const people=[{email:'friend@example.com',state:a==='revoke'?'Revoked':'Pending',deadline:day(6)},{email:'joined@example.com',state:'Joined'}];if(a==='invite'&&body.p_email&&!people.some(p=>p.email===body.p_email))people.push({email:body.p_email,state:'Pending',deadline:day(7)});return {member:true,owner:who==='owner',people}}
 if(url.includes('danskdag_progress'))return method==='GET'?[{progress:practised,revision:3}]:[{revision:4}]
 if(url.includes('/auth/v1/token'))return {...session}
 if(url.includes('mindgarden')&&url.includes('/access'))return {token:'t',expiresIn:3600}
 if(url.includes('mindgarden')&&url.includes('ai-code'))return {sent:true}
 return {}
}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
// --- what the page tells about itself
function inPage(){
 const mk=()=>{let n=7;Math.random=()=>(n=(n*1103515245+12345)%2147483648)/2147483648};mk()
 window.__did=[];window.__seen=0
 const note=(o,f,w)=>{const old=o[f];o[f]=function(...a){__did.push(w);return old.apply(this,a)}}
 note(HTMLMediaElement.prototype,'play','sound');if(window.speechSynthesis)note(speechSynthesis.constructor.prototype,'speak','sound');if(navigator.clipboard)navigator.clipboard.writeText=async()=>{__did.push('copied')}
 window.open=()=>{__did.push('new tab');return null};window.print=()=>__did.push('print')
 const shown=e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.width>1&&b.height>1&&c.visibility!=='hidden'&&c.pointerEvents!=='none'&&!e.closest('[hidden],[inert]')&&e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true})&&!(e.closest('details:not([open])')&&!e.closest('summary'))}
 const plain=t=>(t||'').trim().replace(/\s+/g,' ').replace(/\d+/g,'#').slice(0,60)
 const label=e=>(e.getAttribute('aria-label')||(e.type==='checkbox'||e.type==='radio'?e.closest('label')?.textContent:'')||e.textContent||e.value||e.title||'').trim().replace(/\s+/g,' ').slice(0,70)
 window.__list=()=>{document.querySelectorAll('[data-press-id]').forEach(e=>delete e.dataset.pressId);const d=document.querySelector('dialog[open]');return [...(d||document).querySelectorAll('button,a[href],summary,[role=button],input[type=checkbox],input[type=radio],select')].filter(e=>!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&shown(e)).map((e,i)=>{e.dataset.pressId=i;return {i,label:label(e),now:!!e.closest('[aria-current],[aria-pressed=true],[aria-selected=true]'),place:location.hash.replace(/\d+/g,'#').replace(/\/.*/,'')+'~'+plain(document.querySelector('main h1')?.textContent)+'~'+(d?plain(d.querySelector('h1,h2')?.textContent||'window'):''),head:!!e.closest('header'),liv:!!e.closest('#livPeek,#livWelcome,#livDrawer,[id^=liv]'),sig:e.tagName+'|'+plain(e.getAttribute('onclick'))+'|'+(e.getAttribute('onclick')?'':plain(label(e)))+'|'+e.className.replace(/\b(on|active|selected)\b/g,'')+'|'+(e.parentElement?.className||'')+(d?'|window':''),href:e.tagName==='A'?e.href:'',target:e.target||'',tag:e.tagName}})}
 window.__state=()=>{const d=document.querySelector('dialog[open]');return [location.hash.replace(/\d+/g,'#'),plain(document.querySelector('main h1')?.textContent),d?plain(d.querySelector('h1,h2')?.textContent||d.textContent):'',document.querySelector('#livDrawer:not([hidden])')?'chat':'',[...new Set(__list().filter(x=>!x.head).map(x=>x.sig))].sort().join('~')].join('§')}
 // The whole text with the clocks left out, and whether each control is on, to tell "nothing changed" from "changed out of sight".
 window.__all=()=>{const t=[...document.querySelectorAll('#time,.clock,[role=timer]')],o=t.map(e=>e.style.display);t.forEach(e=>e.style.display='none');const s=document.body.innerText+[...document.querySelectorAll('input,textarea,select,details,button')].map(e=>(e.value||'')+(e.checked||'')+(e.open||'')+(e.getAttribute('aria-pressed')||'')+e.disabled).join();t.forEach((e,i)=>e.style.display=o[i]);return s}
 addEventListener('DOMContentLoaded',()=>{new MutationObserver(m=>__seen+=m.length).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});const s=document.createElement('style');s.textContent='#time{visibility:hidden!important}';document.head.append(s)})
}
const W=wide?1280:390,HH=wide?800:844
async function fresh(hash){
 const ctx=await browser.newContext({viewport:{width:W,height:HH},hasTouch:!wide,isMobile:!wide,reducedMotion:'reduce',timezoneId:'Europe/Copenhagen',locale:'en-GB'})
 await ctx.addInitScript(inPage);await english(null,ctx);await choose(ctx)
 await ctx.addInitScript(([seed,sess])=>{if(!sessionStorage.seeded){sessionStorage.seeded=1;sessionStorage['danskdag.asGuest']='1';if(seed)localStorage['danskdag.v2']=JSON.stringify(seed);if(sess)sessionStorage['danskdag.account']=JSON.stringify(sess)}},[who==='new'?null:practised,account?session:null])
 const w={ctx,errors:[],calls:[],asked:[]}
 await ctx.route('**/*',async r=>{const q=r.request(),u=q.url();if(u.startsWith(base)||/^(data|blob):/.test(u))return r.continue();if(u.includes('cdn.jsdelivr.net'))return r.fulfill({status:200,headers:{...H,'content-type':'text/javascript'},body:sdk});if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H,body:''})
  let b=null;try{b=q.postDataJSON()}catch{};if(/supabase\.co|mindgarden\.foshchii\.com\/api/.test(u)){w.calls.push(q.method()+' '+u.replace(/^https:\/\/[^/]+/,'').slice(0,60));await new Promise(r=>setTimeout(r,150));if(u.includes('/api/chat'))return r.fulfill({status:200,headers:{...H,'content-type':'text/event-stream'},body:'data: '+JSON.stringify({text:'I en dansk hovedsætning står verbet på plads nummer to.'})+'\n\ndata: [DONE]\n\n'});return r.fulfill({status:200,headers:{...H,'content-type':'application/json'},body:JSON.stringify(reply(u,q.method(),b))})}
  return r.abort()})
 const p=w.page=await ctx.newPage()
 p.on('pageerror',e=>w.errors.push(e.message));p.on('dialog',d=>{w.asked.push(d.message());d.accept().catch(()=>{})})
 await p.goto(U+(hash?'#'+hash:''));await p.waitForFunction(()=>document.querySelector('main h1,main h2,#lvGame *,dialog[open]'),null,{timeout:8000}).catch(()=>w.errors.push('never showed anything'))
 if(account)await p.waitForFunction(()=>/Account|Акаунт/.test(document.querySelector('#account')?.textContent||''),null,{timeout:8000}).catch(()=>w.errors.push('login never finished'))
 await p.waitForTimeout(350);return w
}
const WORDS=['jeg','bor','hus']
async function step(w,s){const p=w.page
 if(s.fill){await p.evaluate(()=>{for(const e of document.querySelectorAll('dialog[open] input,dialog[open] textarea,main input,main textarea,#livDrawer:not([hidden]) textarea'))if(!/checkbox|radio|hidden|file/.test(e.type)&&!e.disabled&&e.getBoundingClientRect().width&&!e.value){const v=e.type==='email'?'new@example.com':e.type==='date'?'2027-05-20':e.type==='number'?'3':e.type==='password'?'secret-word':e.tagName==='TEXTAREA'?'Hej. Jeg bor i Vejle, og jeg vil gerne lære dansk.':'jeg';const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value');d.set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}});await p.waitForTimeout(250);return true}
 const list=await p.evaluate(()=>__list()),x=list.find(x=>x.i===s.i&&x.sig===s.sig)||list.find(x=>x.sig===s.sig);if(!x)return false
 const el=p.locator(`[data-press-id="${x.i}"]`).first()
 try{if(x.tag==='SELECT')await el.selectOption({index:1},{timeout:3000});else await el.click({timeout:3000})}catch{return false}
 await p.waitForTimeout(450);return true}
const layouts=new Set(),found=[],count={states:0,presses:0,ok:0,skipped:0},done=new Map(),states=new Set(),links=new Map()
const flag=(kind,at,x,more='')=>{found.push({kind,at,label:x.label,more});console.log(kind.padEnd(8),at,'»',x.label,more?'| '+more:'')}
const name=s=>s.fill?'(type something)':'"'+s.label+'"'
let shots=0
async function press(hash,trail,x){
 const at='#'+hash+(trail.length?' › '+trail.map(name).join(' › '):''),w=await fresh(hash),p=w.page
 try{
  for(const s of trail)if(!await step(w,s)){count.skipped++;return}
  w.errors.length=0
  const list=await p.evaluate(()=>__list()),y=list.find(y=>y.i===x.i&&y.sig===x.sig);if(!y){count.skipped++;return}
  const el=p.locator(`[data-press-id="${y.i}"]`).first();await el.scrollIntoViewIfNeeded({timeout:2000}).catch(()=>{})
  const box=await el.boundingBox();if(!box){count.skipped++;return}
  // A label's box: the press lands on the words, as a finger would.
  const cx=box.x+box.width/2,cy=box.y+box.height/2
  const top=await p.evaluate(([x,y,i])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(`[data-press-id="${i}"]`);return !e?'outside':t.contains(e)||e.contains(t)||e.closest('label')?.contains(t)?'':(e.id||e.className||e.tagName).toString().slice(0,50)},[cx,cy,y.i])
  if(top&&top!=='outside'){await p.evaluate(()=>scrollBy(0,innerHeight/3));await p.waitForTimeout(60)}
  // A control behind Liv's open chat is out of reach for a person too: her window has its own close button.
  if(await p.evaluate(i=>{const t=document.querySelector(`[data-press-id="${i}"]`),b=t.getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!e?.closest('#livDrawer')&&!t.closest('#livDrawer')},y.i)){count.behind=(count.behind||0)+1;return}
  if(wide)await el.hover({timeout:1500}).catch(()=>{})
  await p.waitForTimeout(120)
  const snap=()=>p.screenshot({animations:'disabled'});let a=await snap();await p.waitForTimeout(150);const calm=a.equals(a=await snap())
  const before=await p.evaluate(()=>{__did.length=0;__seen=0;const d=document.querySelector('dialog[open]');return {all:__all(),url:location.href,win:d?(d.querySelector('h1,h2')?.textContent||'window').trim().slice(0,60):'',h1:document.querySelector('main h1')?.textContent}})
  let refused='';try{if(y.tag==='SELECT')await el.selectOption({index:1},{timeout:2500});else if(wide)await el.click({timeout:2500});else await el.tap({timeout:2500})}catch(e){refused=(e.message.match(/- (<.*intercepts pointer events|element is (?:outside|not)[^\n]*)/)||[])[1]||e.message.replace(/\s+/g,' ').slice(0,160)}
  count.presses++
  await p.waitForTimeout(950)
  const gone=p.url().split('#')[0]!==U
  if(gone){count.ok++;return}
  const b=await snap(),after=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return {all:__all(),url:location.href,win:d?(d.querySelector('h1,h2')?.textContent||'window').trim().slice(0,60):'',h1:document.querySelector('main h1')?.textContent,did:[...new Set(__did)],seen:__seen,toast:!!document.querySelector('#toast.on')}})
  const same=calm?a.equals(b):after.all===before.all
  let kind='';
  if(refused)kind='BLOCKED'
  else if(w.errors.length)kind='ERROR'
  else if(after.url!==before.url||w.asked.length)kind=''
  else if(same&&after.did.includes('sound'))kind=''
  else if(same&&after.did.length)kind='SILENT'
  else if(same&&after.all!==before.all)kind='UNSEEN'
  else if(same&&x.now)kind='' // it was already chosen, and says so
  else if(same&&after.seen>3)kind='BLINK'
  else if(same)kind='NOTHING'
  else if(before.win&&!after.win&&!after.toast&&!/^(Close|×|✕|Exit|Cancel|Not now|Keep|Back|Закрити|Вийти|Скасувати|Не зараз|Залишити|Назад|Продовжити без)/i.test(x.label)&&after.h1===before.h1)kind='CLOSED'
  if(kind){flag(kind,at,x,[refused,w.errors[0],after.did.join(','),kind==='CLOSED'?before.win:'',calm?'':'moving picture'].filter(Boolean).join(' · ').slice(0,220));if(shots<24){shots++;const f=`${path.basename(root)==="old"?"live":"press"}_${who}${part}-${String(shots).padStart(2,"0")}`;await writeFile(`shots/${f}.png`,b);console.log('         picture',f)}}else count.ok++
  if(NATIVE)for(const t of await p.evaluate(()=>__layout()))if(!layouts.has(t)){layouts.add(t);console.log('LAYOUT',at,'»',x.label,'|',t)}
  const state=await p.evaluate(()=>__state())
  if(!states.has(state)&&trail.length<3&&!refused&&!w.errors.length){states.add(state);queue.push([hash,[...trail,{i:y.i,sig:y.sig,label:x.label}]])}
 }catch(e){count.skipped++;if(!/closed|destroyed|navigat/i.test(e.message))console.log('         lost at',at,'»',x.label,e.message.slice(0,120))}finally{await w.ctx.close().catch(()=>{})}
}
const HASHES=['','course','course/2','grammar','placement','placement/test','lesson/1','lesson/5','lesson/1/practice','lesson/5/practice','lesson/5/practice/3','lesson/30/practice','lesson/5/writing','chapter/1','chapter/6','conversations','conversations/2','conversations/7','quest/affairs','quest/words','quest/reading','quest/oral','quest/pd3','words','vocabulary','exams','review','progress','attempts','round/weak','reading','coach','round','round/missed','round/values','round/history','round/residence','civics','practice','forms','proofreading','values','values/202411','values/202305/test','daily','resources','topics','residence','citizenship','papers','oral','dates','dates-pd3','dates-pd2','dates-residence','dates-citizenship','may2025','chart','writing','traffic','writing-2023','possessives','indirect','login','lillevig','lillevig/play','lillevig/l01','lillevig/l07','lillevig/l20','lillevig/t04','lillevig/pairs','lillevig/radio','lillevig/encore/band','invites','nothing-here']
// ONLY=<pattern> keeps to the screens that a change touches.
const queue=HASHES.filter(h=>new RegExp(process.env.ONLY||'').test(h)).filter((h,i)=>i%parts===part).map(h=>[h,[]])
const t0=Date.now(),left=()=>Date.now()-t0<MIN*6e4
async function open([hash,trail]){
 const at='#'+hash+(trail.length?' › '+trail.map(name).join(' › '):''),w=await fresh(hash);let list=[],texts=false
 try{for(const s of trail)if(!await step(w,s))return
  if(!trail.length&&w.errors.length)flag('ERROR',at,{label:'(opening it)'},w.errors[0])
  const state=await w.page.evaluate(()=>__state());if(!trail.length)states.add(state)
  const old=w.errors.length;await w.page.evaluate(()=>scrollTo(0,0));list=await w.page.evaluate(()=>__list())
  texts=!trail.some(s=>s.fill)&&await w.page.evaluate(()=>[...document.querySelectorAll('dialog[open] input,dialog[open] textarea,main input,main textarea,#livDrawer:not([hidden]) textarea')].some(e=>!/checkbox|radio|hidden/.test(e.type)&&!e.disabled&&e.getBoundingClientRect().width&&!e.value))
  for(const x of list)if(x.href){const u=x.href.split('#')[0];if(u.startsWith(base)){const f=new URL(u).pathname;if(!links.has(u)){links.set(u,at);try{await readFile(path.join(root,f.endsWith('/')?f+'index.html':f))}catch{flag('DEADLINK',at,x,u.slice(base.length))}}}else if(!x.target&&!/^(data|blob|mailto):/.test(u))flag('LEAVES',at,x,'opens '+new URL(x.href).host+' in this tab')}
 }catch(e){console.log('         lost opening',at,e.message.slice(0,100));return}finally{await w.ctx.close().catch(()=>{})}
 count.states++
 if(texts&&trail.length<3)queue.push([hash,[...trail,{fill:true}]])
 for(const x of list){
  if(x.target==='_blank'&&x.href&&!x.href.startsWith(base)){const k='out '+x.href;if(!done.has(k)){done.set(k,1)};continue}
  // The same button in the header is pressed on a few screens; rows of alike buttons are pressed three times a screen.
  const k=(x.head?'head|':x.place+(trail.some(s=>s.fill)?'|typed|':'|'))+x.sig,n=done.get(k)||0;if(n>=(x.head?4:3))continue;done.set(k,n+1);jobs.push([hash,trail,x])
 }
}
const jobs=[]
let busy=0
await Promise.all(Array.from({length:6},async()=>{while(left()){const j=jobs.shift();if(j){busy++;await press(...j);busy--;continue}const q=queue.shift();if(q){busy++;await open(q);busy--;continue}if(!busy)break;await new Promise(r=>setTimeout(r,100))}}))
console.log('\nSUMMARY',who,share,JSON.stringify(count),'screens and windows still to open',queue.length,'presses still to do',jobs.length,'| links checked',links.size)
const by={};for(const f of found){const k=f.kind+' "'+f.label.replace(/\d+/g,'#')+'"';(by[k]??=[]).push(f.at)}
for(const [k,v] of Object.entries(by).sort())console.log('FOUND',k,'×'+v.length,'e.g.',v[0])
await browser.close();server.close()
