// Pictures for the report. node gallery.mjs <site folder> <phone|computer>
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium,webkit}=rq('playwright-core'),root=path.resolve(process.argv[2]),size=process.argv[3]||'phone',uk=process.env.NATIVE==='uk',[W,Hh]={phone:[390,800],tablet:[820,1100],computer:[1366,760]}[size]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
let lost=false;const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';if(lost&&p.includes('/lang/'))throw 1;const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/'
const browser=await(process.env.ENGINE==='webkit'?webkit.launch():chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})),sdk=await(await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js')).text()
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},json=(status,o)=>({status,headers:{...H,'content-type':'application/json'},body:JSON.stringify(o)})
const token=[{alg:'HS256'},{sub:'u1',exp:4102444800}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64').replace(/=/g,'')).join('.')+'.x',session={access_token:token,refresh_token:'r',token_type:'bearer',expires_in:9e6,expires_at:4102444800,user:{id:'u1',email:'learner@example.com',aud:'authenticated'}}
let bad=0,n=0,shots=0;const ok=(name,yes,got='')=>{n++;if(!yes)bad++;console.log((yes?'PASS  ':'FAIL  ')+name+(yes?'':'   got: '+JSON.stringify(got)?.slice(0,500)))}
async function device(cloud){
 const ctx=await browser.newContext({viewport:{width:W,height:Hh},hasTouch:size!=='computer',isMobile:size==='phone'&&process.env.ENGINE!=='webkit',deviceScaleFactor:size==='phone'?2:1.5,reducedMotion:'reduce',timezoneId:'Europe/Copenhagen',locale:uk?'uk-UA':'en-GB'}),d={ctx,cloud,chats:[],errors:[]}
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
// Pictures for the report, in Ukrainian, with a made-up account. Liv's answer is an example written for the picture.
const reply=b=>/Check this Danish test/.test(b.question)?'1: '+'ABC'[b.idea.body.split(/ [ABC]\) /).slice(1,4).findIndex(x=>x==='arbejder jeg')]:/Find the pattern/.test(b.question)?'TIP: Після слова часу на початку речення у данській одразу йде дієслово: I dag arbejder jeg. Українською можна сказати «Сьогодні я працюю», а данською так не можна.\nQ: I dag ___ på kontoret. | arbejder jeg | jeg arbejder | jeg arbejde | Після i dag дієслово стоїть другим.':'Бо I dag уже стоїть на першому місці, а дієслово в данській завжди друге.\n\nУкраїнською можна «Сьогодні я працюю». Данською лише: I dag arbejder jeg.'
const cloud={rev:1,progress:{wins:{},history:[],livQuiet:true,native:'uk',nativeAt:5}}
let d=await device({rev:0}),p=await d.tab('join');await shot(p,'question');await tap(p,'[data-native=uk]');await loaded(p);await shot(p,'login')
d=await device(cloud);await d.ctx.addInitScript(()=>{localStorage['danskdag.native']??='uk'});p=await d.tab('');await tap(p,'#offerLogin');await logIn(p);await p.waitForTimeout(7000)
const at=async h=>{await p.evaluate(h=>{dialog.open&&dialog.close();location.hash=h;scrollTo(0,0)},h);await p.waitForTimeout(1100)}
await shot(p,'map');await at('lesson/5');await shot(p,'lesson');await p.evaluate(()=>drill(4,6));await p.waitForTimeout(400);const q=await p.evaluate(()=>exercise(4,6));if(await p.locator('#controls input').count()){await p.fill('#controls input','i');await p.keyboard.press('Enter')}else await tap(p,p.locator('#controls .answer').first());await p.waitForTimeout(400);await shot(p,'exercise')
await at('lillevig/bakery');await p.waitForTimeout(900);await shot(p,'game');await at('lillevig/t04');await p.waitForTimeout(900);await shot(p,'game2')
await p.evaluate(()=>{for(const c of ['coach:5','form:3','coach:9'])livMark(c,false,1);save()});await at('round/weak');await p.waitForSelector('#weakGo');await p.waitForTimeout(400);await shot(p,'weak')
await p.evaluate(()=>drill(4,7));await p.waitForTimeout(300);await p.evaluate(()=>companion.open());await p.waitForTimeout(400);await p.fill('#livDrawer [data-query]','Чому «arbejder jeg», а не «jeg arbejder»?');await tap(p,'#livDrawer [data-send-ai]');await p.waitForTimeout(1800);await shot(p,'liv');await p.evaluate(()=>companion.close(false))
await p.evaluate(()=>mode());await p.waitForTimeout(400);await shot(p,'settings');await at('exams');await shot(p,'exams')
console.log('SUMMARY gallery '+size);await browser.close();server.close()
