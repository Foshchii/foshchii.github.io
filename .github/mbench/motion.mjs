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
 execFileSync('sudo',['apt-get','install','-y','-qq','ffmpeg'],{stdio:'ignore'})
 const [d,p]=await member();await ready(p);await p.waitForTimeout(1500)
 const film=async(name,hash,secs,sel,wide)=>{
  await at(p,hash);await p.waitForTimeout(1500)
  await p.evaluate(sel=>{const e=document.querySelector(sel),b=e.getBoundingClientRect();scrollBy(0,b.top-(innerHeight-b.height)/2)},sel);await p.waitForTimeout(400)
  mkdirSync('film/'+name,{recursive:true});await p.clock.pauseAt(Date.now()+2000+Math.random()*10)
  const n=secs*12
  for(let i=0;i<n;i++){await p.clock.runFor(1000/12);await p.evaluate(t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t}),4000+i*1000/12);await p.screenshot({path:`film/${name}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}
  await p.clock.resume()
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','12','-i',`film/${name}/%04d.jpg`,'-vf',`scale=${wide}:-2:flags=lanczos`,'-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',`film/${name}.mp4`]);give(name,`film/${name}.mp4`)
 }
 const w=size==='phone'?780:1366
 await film(size+'-map','',14,'.map',w);await film(size+'-harbour','lillevig',10,'.map',w);if(size!=='phone')await film(size+'-castle','exams',6,'.scene',w)
 ok('no page errors',!d.errors.length,d.errors)
}
console.log('SUMMARY '+part+' '+size+': '+(n-bad)+' of '+n+' passed');await browser.close();server.close();process.exit(bad?1:0)
