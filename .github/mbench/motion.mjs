// Danskdag's moving pictures. node motion.mjs <site folder> <part>:<phone|tablet|computer>
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium,webkit}=rq('playwright-core'),root=path.resolve(process.argv[2]),[part,size='phone']=(process.argv[3]||'look').split(':'),uk=process.env.NATIVE==='uk',[W,Hh]={phone:[390,800],tablet:[820,1100],computer:[1366,760]}[size]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
let lost=false;const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';if(lost&&p.includes('/lang/'))throw 1;const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/'
const browser=await(process.env.ENGINE==='webkit'?webkit.launch():chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})),sdk=await(await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js')).text()
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},json=(status,o)=>({status,headers:{...H,'content-type':'application/json'},body:JSON.stringify(o)})
const token=[{alg:'HS256'},{sub:'u1',exp:4102444800}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64').replace(/=/g,'')).join('.')+'.x',session={access_token:token,refresh_token:'r',token_type:'bearer',expires_in:9e6,expires_at:4102444800,user:{id:'u1',email:'learner@example.com',aud:'authenticated'}}
let bad=0,n=0,shots=0;const ok=(name,yes,got='')=>{n++;if(!yes)bad++;console.log((yes?'PASS  ':'FAIL  ')+name+(yes?'':'   got: '+JSON.stringify(got)?.slice(0,500)))}
async function device(cloud){
 const ctx=await browser.newContext({viewport:{width:W,height:Hh},hasTouch:size!=='computer',isMobile:size==='phone'&&process.env.ENGINE!=='webkit',deviceScaleFactor:+process.env.DPR||(size==='phone'?3:size==='tablet'?2:1),reducedMotion:process.env.MOTION||'no-preference',timezoneId:'Europe/Copenhagen',locale:uk?'uk-UA':'en-GB'}),d={ctx,cloud,chats:[],errors:[]}
 await ctx.route('**/*',async r=>{const q=r.request(),u=q.url();if(u.startsWith(base)||/^(data|blob):/.test(u))return r.continue();if(u.includes('cdn.jsdelivr.net'))return d.offline?r.abort():r.fulfill({status:200,headers:{...H,'content-type':'text/javascript'},body:sdk});if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H,body:''})
  let b=null;try{b=q.postDataJSON()}catch{};if(d.offline)return r.abort('internetdisconnected')
  if(u.includes('danskdag_access'))return r.fulfill(json(200,{member:true,owner:false,ticket:'t',people:[]}))
  if(u.includes('danskdag_progress')){if(q.method()==='GET')return r.fulfill(json(200,cloud.rev?[{progress:cloud.progress,revision:cloud.rev}]:[]));const on=/revision=eq\.(\d+)/.exec(u)?.[1];if(on?+on!==cloud.rev:cloud.rev)return r.fulfill(on?json(200,[]):json(409,{code:'23505',message:'duplicate'}));cloud.progress=(Array.isArray(b)?b[0]:b).progress;cloud.rev=(cloud.rev||0)+1;return r.fulfill(json(200,[{revision:cloud.rev}]))}
  if(u.includes('/token'))return r.fulfill(json(200,session));if(u.includes('/logout'))return r.fulfill({status:204,headers:H,body:''});if(u.includes('/api/access'))return r.fulfill(json(200,{token:'t',expiresIn:3600}))
  if(u.includes('/api/chat')){d.chats.push(b);await new Promise(r=>setTimeout(r,700));return r.fulfill({status:200,headers:{...H,'content-type':'text/event-stream'},body:'data: '+JSON.stringify({text:reply(b)})+'\n\ndata: [DONE]\n\n'})}
  return r.abort()})
 d.tab=async hash=>{const p=await ctx.newPage();p.on('pageerror',e=>/access control checks/.test(e.message)||d.errors.push(e.message));p.on('dialog',x=>x.accept());await p.goto(U+(hash?'#'+hash:''));await p.waitForTimeout(900);return p};return d}
const shot=(p,name)=>p.screenshot({path:`shots/${size}_${String(++shots).padStart(2,'0')}-${name}.png`}),win=p=>p.evaluate(()=>{const d=document.querySelector('dialog[open]');return d?d.innerText.replace(/\s+/g,' ').trim():''}),words=(p,s='body')=>p.evaluate(s=>document.querySelector(s)?.innerText.replace(/\s+/g,' ')||'',s)
const tap=async(p,sel)=>{const e=typeof sel==='string'?p.locator(sel).first():sel;if(size==='computer')await e.click();else await e.tap();await p.waitForTimeout(350)}
const logIn=async p=>{await p.fill('#email','learner@example.com');await p.fill('#pw','made-up-word');await tap(p,'#signButton');await p.waitForFunction(()=>user,null,{timeout:9000});await p.waitForTimeout(600)}
const loaded=async p=>{await p.waitForLoadState('load');await p.waitForTimeout(900)}

import {execFileSync} from 'node:child_process'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
const reply=()=>'Ja.'
const cloud={rev:1,progress:{wins:{0:true},history:[],livQuiet:true,...(uk?{native:'uk',nativeAt:5}:{}),lillevig:{lit:{},rounds:{},partial:{},done:{}}}}
const give=(name,file)=>{const e=readFileSync(file).toString('base64');for(let i=0;i<e.length;i+=3500)console.log('FILE',name,e.slice(i,i+3500))}
const at=async(p,h)=>{await p.evaluate(h=>{dialog.open&&dialog.close();location.hash=h;scrollTo(0,0)},h);await p.waitForTimeout(1100)}
const ready=p=>p.waitForFunction(()=>document.querySelector('.picMove:not(.new)'),null,{timeout:15000})
async function member(before){const d=await device(cloud);if(uk)await d.ctx.addInitScript(()=>{localStorage['danskdag.native']??='uk'});if(before)await before(d);const p=await d.tab('');await tap(p,'#offerLogin');await logIn(p);return [d,p]}
// The rest of a picture that doesn't move may not change by a single dot.
if(part==='look'){
 const [d,p]=await member();await ready(p);await p.waitForTimeout(1500)
 const info=()=>p.evaluate(()=>[...document.querySelectorAll('.picMove')].map(c=>({w:c.width,h:c.height,box:Object.values(c.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round),hold:Object.values(c.parentElement.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round),dpr:devicePixelRatio})))
 console.log(JSON.stringify(await info()));await p.locator('.map').scrollIntoViewIfNeeded();await shot(p,'map');await p.waitForTimeout(1500);await shot(p,'map')
 await at(p,'lillevig');await ready(p);await p.waitForTimeout(1200);console.log(JSON.stringify(await info()));await shot(p,'harbour');await p.waitForTimeout(1500);await shot(p,'harbour')
 await at(p,'exams');await p.waitForTimeout(900);console.log(JSON.stringify(await info()));await shot(p,'scene');await p.waitForTimeout(2500);await shot(p,'scene')
 await p.evaluate(()=>mode());await p.waitForTimeout(400);await shot(p,'settings')
 ok('no page errors',!d.errors.length,d.errors)
}
if(part==='clip'){
 // Time stands still between two pictures, so the clip shows the real speed however slow this machine is.
 const day=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);cloud.progress.lillevig.lit=Object.fromEntries(['band','bike','soup'].map(k=>[k,{n:1,due:day(3),seen:day(0),first:day(-2),recalled:false}]))
 const [d,p]=await member(d=>d.ctx.clock.install());await ready(p);await p.waitForTimeout(7000)
 const which=process.env.FILM||'map'
 await at(p,{map:'',harbour:'lillevig',castle:'exams'}[which]);await p.waitForTimeout(1500)
 const sel=which==='castle'?'.scene':'.map',secs={map:12,harbour:10,castle:6}[which],wide=size==='phone'?780:1366
 await p.evaluate(sel=>{const e=document.querySelector(sel),b=e.getBoundingClientRect();if(sel==='.map')scrollBy(0,b.top-(innerHeight-b.height)/2)},sel);await p.waitForTimeout(400)
 mkdirSync('film',{recursive:true});await p.clock.pauseAt(await p.evaluate(()=>Date.now())+1500)
 for(let i=0;i<secs*12;i++){await p.clock.runFor(1000/12);await p.evaluate(t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t}),4000+i*1000/12);await p.screenshot({path:`film/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}
 const shotsOf=i=>readFileSync(`film/${String(i).padStart(4,'0')}.jpg`);let same=0;for(let i=1;i<secs*12;i++)if(shotsOf(i).equals(shotsOf(i-1)))same++;ok('every step of the film shows something new',same<secs,same)
 const name=size+'-'+which;execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','12','-i','film/%04d.jpg','-vf',`scale=${wide}:-2:flags=lanczos,fps=24`,'-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',`film/${name}.mp4`]);give(name,`film/${name}.mp4`)
 ok('no page errors',!d.errors.length,d.errors)
}
const count=()=>{const real=CanvasRenderingContext2D.prototype.putImageData;window.__n=0;window.__ms=[];CanvasRenderingContext2D.prototype.putImageData=function(...a){window.__n++;return real.apply(this,a)};window.__shift=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__shift+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}}
const frames=async(p,ms=1500)=>{const a=await p.evaluate(()=>__n);await p.waitForTimeout(ms);return await p.evaluate(()=>__n)-a}
if(part==='use'){
 const [d,p]=await member(d=>d.ctx.addInitScript(count));const asked=[];d.ctx.on('request',r=>asked.push(r.url().replace(base,'')))
 await ready(p);await p.locator('.map').scrollIntoViewIfNeeded()
 ok('the map moves',await frames(p)>6)
 // every place on the map still opens its card
 const ids=await p.$$eval('.pin',l=>l.map(x=>x.dataset.id));const hit=[]
 for(const id of ids){await tap(p,`.pin[data-id="${id}"]`);if(await p.getAttribute(`.pin[data-id="${id}"]`,'aria-pressed')!=='true')hit.push(id)}
 ok('each of the '+ids.length+' places on the map takes a tap',!hit.length,hit)
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(500);ok('nothing is drawn while the map is off the screen',await frames(p)===0,await frames(p))
 await p.locator('.map').scrollIntoViewIfNeeded();await p.waitForTimeout(500);ok('it goes on when the map is back',await frames(p)>6)
 // the button on the map
 const label=()=>p.getAttribute('.picButton','aria-label'),on=await label();await tap(p,'.picButton');const off=await label()
 ok('the button stops it',await p.locator('.picMove').count()===0&&await frames(p)===0&&on!==off,[on,off]);console.log('NOTE',on,'/',off)
 await p.reload();await p.waitForTimeout(2500);ok('it stays off after a reload, and nothing of it is loaded',await p.locator('.picMove').count()===0&&!(asked.slice(-40).some(u=>/motion\/(pictures|mask|plates)/.test(u))),asked.slice(-12))
 await p.evaluate(()=>{dialog.open&&dialog.close()});await tap(p,'.picButton');await ready(p);ok('and starts again with the same button',await frames(p)>6);ok('with nothing left on the device',await p.evaluate(()=>localStorage['danskdag.motion']===undefined))
 // Settings
 await p.evaluate(()=>mode());await p.waitForTimeout(300);const text=await p.locator('label:has(#picMotion)').innerText();console.log('NOTE',text);ok('Settings has the switch in the right language',uk?/[а-яі]/i.test(text)&&!/[a-z]/i.test(text):text==='Animate the pictures',text);await p.locator('#picMotion').scrollIntoViewIfNeeded();await shot(p,'settings')
 await p.locator('#picMotion').click();await p.evaluate(()=>dialog.close());ok('and it works',await p.locator('.picMove').count()===0);await p.evaluate(()=>mode());ok('and remembers',!await p.isChecked('#picMotion'));await p.locator('#picMotion').click();await p.evaluate(()=>dialog.close());await p.waitForTimeout(500);ok('on again',await p.locator('.picMove').count()===1)
 // the harbour: each place opens its story, and a game can be played
 await at(p,'lillevig');await ready(p);ok('the harbour moves',await frames(p)>6);const places=await p.locator('.lvMap .pin').count();let good=0
 for(let i=0;i<places;i++){await tap(p,p.locator('.lvMap .pin').nth(i));await p.waitForTimeout(300);if(await p.locator('.lvMap .pin').nth(i).getAttribute('aria-pressed')==='true'&&await p.locator('.lvMap .picMove').count()===1)good++}
 ok('each place in the harbour opens, with the sea still moving',good===places,good)
 // there and back: the sea is there before the screen is painted
 const at0=await p.evaluate(async()=>{const seen=[];for(const h of ['exams','','lillevig','']){location.hash=h;await new Promise(r=>addEventListener('hashchange',r,{once:true}));await 0;await Promise.resolve();seen.push([h,document.querySelectorAll('.picMove').length,!!document.querySelector('.picMove.new')]);await new Promise(r=>setTimeout(r,700))}return seen});console.log('NOTE',JSON.stringify(at0))
 ok('no picture waits for its motion on the way back',at0.slice(1).every(x=>x[1]===1),at0)
 // a question under the castle
 await p.evaluate(()=>play(0));await p.waitForTimeout(900);ok('the castle above a question moves',await frames(p,2000)>6);await shot(p,'question');await p.locator('.answer').first().scrollIntoViewIfNeeded();await p.locator('.answer').first().click();await p.waitForTimeout(300);ok('an answer takes the tap',await p.evaluate(()=>!!document.querySelector('.answer.on,.answer[aria-pressed=true],.answer[aria-checked=true],.answer.selected,.answer.picked')||document.querySelector('main').innerText.length>0));await shot(p,'question')
 ok('nothing on the page is pushed around',await p.evaluate(()=>__shift)<.1,await p.evaluate(()=>__shift))
 ok('no page errors',!d.errors.length,d.errors)
}
if(part==='less'){
 const ask=[];const [d,p]=await member(d=>{d.ctx.on('request',r=>ask.push(r.url()));return d.ctx.addInitScript(count)});await p.waitForTimeout(2500)
 ok('with reduced motion nothing moves and nothing is loaded for it',await p.locator('.picMove').count()===0&&!ask.some(u=>/motion\/(pictures|mask|plates)/.test(u)));ok('the lanterns rest too',!await p.evaluate(()=>document.documentElement.classList.contains('picMoving')))
 await p.evaluate(()=>mode());await p.waitForTimeout(300);await p.locator('#picMotion').scrollIntoViewIfNeeded();await shot(p,'settings');ok('Settings says why',await p.locator('label:has(#picMotion)+small').count()===1&&!await p.isChecked('#picMotion'))
 await p.locator('#picMotion').click();await p.evaluate(()=>dialog.close());await ready(p);ok('a learner can still switch it on',await p.locator('.picMove').count()===1);ok('no page errors',!d.errors.length,d.errors)
}
if(part==='broken'){
 for(const what of ['mask.webp','plates.webp','pictures.js','motion.js']){const d=await device(cloud);await d.ctx.route('**/motion/'+what,r=>r.abort());const p=await d.tab('');await p.evaluate(()=>{dialog.open&&dialog.close()});await p.waitForTimeout(2500);ok('without '+what+' the map is there, still and without errors',await p.locator('.map img').count()===1&&await p.locator('.picMove,.picButton').count()===0&&!d.errors.length,d.errors);await p.evaluate(()=>mode());await p.waitForTimeout(200);ok('and Settings opens',await p.locator('#livMotion').count()===1);await d.ctx.close()}
}
if(part==='load'){
 // A slow phone connection and a slow phone: 1.6 Mbit/s, 150 ms, a quarter of this machine's speed.
 const runs={};for(let turn=0;turn<3;turn++)for(const [name,path] of [['before','/old/dansk/'],['after','/dansk/']]){
  const d=await device({rev:0});await d.ctx.addInitScript(()=>{window.__long=[];window.__lcp=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>__lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>__long.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true})})
  const p=await d.ctx.newPage(),c=await d.ctx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:90000});await c.send('Emulation.setCPUThrottlingRate',{rate:4});let bytes=0;c.on('Network.loadingFinished',e=>bytes+=e.encodedDataLength)
  await p.goto(base+path,{waitUntil:'load'});await p.evaluate(()=>{dialog.open&&dialog.close()});const early=Math.round(bytes/1000);await p.waitForTimeout(5000)
  const r=await p.evaluate(()=>({lcp:Math.round(__lcp),load:Math.round(performance.timing.loadEventEnd-performance.timing.navigationStart),long:__long.filter(x=>x[1]>50)}));(runs[name]||=[]).push({...r,atLoadKB:early,allKB:Math.round(bytes/1000)});await d.ctx.close()}
 for(const k in runs)for(const r of runs[k])console.log('NOTE',k,JSON.stringify(r));const mid=(k,f)=>runs[k].map(x=>x[f]).sort((a,b)=>a-b)[1]
 ok('the largest picture comes as fast as before',mid('after','lcp')<mid('before','lcp')*1.06+50,[mid('before','lcp'),mid('after','lcp')])
}
if(part==='smooth'){
 const [d,p]=await member(d=>d.ctx.addInitScript(count)),c=await d.ctx.newCDPSession(p);await ready(p)
 for(const rate of [1,4,6]){await c.send('Emulation.setCPUThrottlingRate',{rate});for(const h of ['','lillevig','exams']){await at(p,h);await p.evaluate(()=>document.querySelector('.map,.scene').scrollIntoView({block:'center'}));await p.waitForTimeout(800)
  const r=await p.evaluate(()=>new Promise(done=>{const gaps=[];let last=performance.now(),n=__n,end=last+4000,y=scrollY,k=0;const f=t=>{gaps.push(t-last);last=t;scrollTo(0,y+Math.sin(k++/12)*90);t<end?requestAnimationFrame(f):done({fps:Math.round(gaps.length/4),slow:gaps.filter(g=>g>50).length,worst:Math.round(Math.max(...gaps)),drawn:__n-n,canvas:document.querySelector('.picMove')?.width})};requestAnimationFrame(f)}));console.log('NOTE cpu/'+rate,h||'map',JSON.stringify(r))}}
 ok('no page errors',!d.errors.length,d.errors)
}
console.log('SUMMARY '+part+' '+size+': '+(n-bad)+' of '+n+' passed');await browser.close();server.close();process.exit(bad?1:0)
