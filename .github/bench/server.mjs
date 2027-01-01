// Everything that talks to a server, with a good answer, a slow one, none at all and a refusal. After each press a working
// state or a message must show within a second, and the last words must say what happened. All replies are made up.
// node server.mjs <site folder> [sync|login|invites|ai]
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core'),root=path.resolve(process.argv[2]),only=process.argv[3]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/'
const browser=await chromium.launch({channel:'chrome'}),sdk=await(await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js')).text()
const token=[{alg:'HS256'},{sub:'u1',exp:4102444800}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64').replace(/=/g,'')).join('.')+'.x'
const session={access_token:token,refresh_token:'r',token_type:'bearer',expires_in:9e6,expires_at:4102444800,user:{id:'u1',email:'learner@example.com',aud:'authenticated'}}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
const json=(status,o)=>({status,headers:{...H,'content-type':'application/json'},body:JSON.stringify(o)})
let bad=0,n=0
// mode says how each part of the server behaves: ok, slow, offline, refused, or a ready-made reply.
async function open(hash,{signed=true,owner=false,w=390,h=844,tone='light'}={}){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<700,isMobile:w<700,deviceScaleFactor:w<700?2:1,colorScheme:tone,reducedMotion:'reduce',timezoneId:'Europe/Copenhagen',locale:'en-GB'}),v={mode:{},rev:3,member:true,sent:[],errors:[]}
 if(signed)await ctx.addInitScript(s=>{if(!sessionStorage.seeded){sessionStorage.seeded=1;sessionStorage['danskdag.account']=JSON.stringify(s)}},session)
 await ctx.route('**/*',async r=>{const q=r.request(),u=q.url();if(u.startsWith(base)||/^(data|blob):/.test(u))return r.continue();if(u.includes('cdn.jsdelivr.net'))return r.fulfill({status:200,headers:{...H,'content-type':'text/javascript'},body:sdk});if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H,body:''})
  let b=null;try{b=q.postDataJSON()}catch{}
  const kind=u.includes('danskdag_access')?(b?.p_action==='join'?'access':b.p_action):u.includes('danskdag_progress')?(q.method()==='GET'?'pull':'push'):u.includes('/token')?'login':u.includes('/logout')?'logout':u.includes('/api/chat')?'chat':u.includes('/api/access')?'aiaccess':u.includes('ai-code')?'mail':''
  if(!kind)return r.abort();v.sent.push(kind);const m=v.mode[kind]??v.mode.all??'ok'
  if(m==='offline')return r.abort('internetdisconnected');if(m==='hang')return
  if(m==='slow')await new Promise(r=>setTimeout(r,6000));else await new Promise(r=>setTimeout(r,v.mode.wait??80))
  if(m==='refused')return r.fulfill(json(500,{message:'Internal error'}));if(typeof m==='object')return r.fulfill(json(m.status,m.body))
  if(kind==='pull')return r.fulfill(json(200,v.rev?[{progress:{wins:{2:true},history:[]},revision:v.rev}]:[]));if(kind==='push')return r.fulfill(json(200,[{revision:++v.rev}]))
  if(kind==='login')return r.fulfill(json(200,session));if(kind==='logout')return r.fulfill({status:204,headers:H,body:''})
  if(kind==='aiaccess')return r.fulfill(json(200,{token:'t',expiresIn:3600}));if(kind==='mail')return r.fulfill(json(200,{sent:true}))
  if(kind==='chat')return r.fulfill({status:200,headers:{...H,'content-type':'text/event-stream'},body:'data: '+JSON.stringify({text:'I en dansk hovedsætning står verbet på plads nummer to.'})+'\n\ndata: [DONE]\n\n'})
  const people=v.people??=[{email:'friend@example.com',state:'Pending',deadline:'2027-01-08'},{email:'joined@example.com',state:'Joined'}];if(kind==='invite'&&!people.some(p=>p.email===b.p_email))people.push({email:b.p_email,state:'Pending',deadline:'2027-01-08'});if(kind==='revoke')v.people=people.filter(p=>p.email!==b.p_email)
  return r.fulfill(json(200,{member:v.member,owner,ticket:'t',people:v.people}))})
 const p=v.page=await ctx.newPage();p.on('pageerror',e=>v.errors.push(e.message));p.on('dialog',d=>{v.asked=d.message();d.accept()})
 await p.goto(U+(hash?'#'+hash:''));if(signed)await p.waitForFunction(()=>/Account/.test(document.querySelector('#account')?.textContent||''),null,{timeout:8000});await p.waitForTimeout(400);return v}
// What a person can read now: the text on the screen, and what a screen reader would be told.
const read=p=>p.evaluate(()=>{const see=e=>{const b=e.getBoundingClientRect();return b.width>1&&b.height>1&&b.top<innerHeight&&b.bottom>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity!=='0'},d=document.querySelector('dialog[open]');return {window:d?.querySelector('h1,h2')?.textContent||'',said:[...(d||document).querySelectorAll('[role=status],[role=alert],[aria-live]')].filter(e=>see(e)&&e.innerText.trim()).map(e=>e.innerText.trim().replace(/\s+/g,' ')).join(' | '),busy:[...document.querySelectorAll('button')].filter(see).map(b=>b.textContent.trim()).filter(t=>/…$/.test(t)).join(),buttons:[...(d||document).querySelectorAll('button')].filter(see).map(b=>b.textContent.trim().replace(/\s+/g,' ')).join(' · ').slice(0,200)}})
async function says(v,name,act,want,{wait=900,windowIs,picture=true}={}){
 const p=v.page,was=await read(p);await act();await p.waitForTimeout(250);const first=await read(p);await p.waitForTimeout(500);const late=await read(p),soon=first.busy||first.said!==was.said||first.window!==was.window?first:late
 let end=soon;for(let i=0;i<(wait+700)/100&&!want.test(end.said);i++){await p.waitForTimeout(100);end=await read(p)}
 const quick=!!soon.busy||(soon.said!==was.said&&!!soon.said)||soon.window!==was.window,yes=quick&&want.test(end.said)&&(windowIs===undefined||end.window===windowIs)&&!v.errors.length
 n++;if(!yes)bad++;console.log((yes?'PASS  ':'FAIL  ')+name+'\n      at once: '+[soon.busy,soon.said].filter(Boolean).join(' / ').slice(0,200)+'\n      then: '+end.said.slice(0,330)+(yes?'':'\n      window: '+end.window+' | buttons: '+end.buttons+' | quick='+quick+' | '+v.errors.join()))
 if(picture)await p.screenshot({path:`shots/server-${String(n).padStart(2,'0')}-${name.replace(/[^a-z]+/gi,'-').slice(0,30)}.png`});return end}
const press=(v,name)=>async()=>{const d=v.page.locator('dialog[open]');await((await d.count()?d:v.page).getByRole('button',{name,exact:true}).first().click({timeout:5000}))}
const acct=async v=>{await v.page.locator('#account').click();await v.page.waitForTimeout(250)}
const ok=(name,yes,got='')=>{n++;if(!yes)bad++;console.log((yes?'PASS  ':'FAIL  ')+name+(yes?'':'  got: '+JSON.stringify(got)))}
const jobs={
 async sync(){
  let v=await open('');await acct(v);const Y={windowIs:'Your account'}
  await says(v,'Sync now, nothing new',press(v,'Sync now'),/^Synced \| Already up to date\. Checked at \d\d:\d\d\.|^Already up to date/,Y)
  await says(v,'Sync now, pressed again',press(v,'Sync now'),/Already up to date/,Y)
  v.mode.all='offline';await says(v,'Sync now without a connection',press(v,'Sync now'),/Not synced: there is no connection\. Your answers are safe/,{...Y,wait:15000});await says(v,'…and Try again while still offline',press(v,'Try again'),/no connection/,{...Y,wait:15000})
  v.mode.all='ok';await says(v,'…and Try again when back online',press(v,'Try again'),/Already up to date/,Y);ok('The button reads Sync now again',await v.page.getByRole('button',{name:'Sync now',exact:true}).count()===1)
  v.mode.all='refused';await says(v,'Sync now, the server has a fault',press(v,'Sync now'),/Not synced: the server could not do it just now/,{...Y,wait:15000})
  v.mode.all={status:401,body:{code:'PGRST303',message:'JWT expired'}};await says(v,'Sync now after the login has ended',press(v,'Try again'),/your login has ended.*Log out, and log in again/,{...Y,wait:9000})
  v.mode.all='ok';v.mode.access='slow';await says(v,'Sync now, a slow server',press(v,'Try again'),/Still waiting for the server/,{...Y,wait:6000});await v.page.waitForTimeout(2500);ok('…ends with the result',/Already up to date/.test((await read(v.page)).said),await read(v.page))
  await press(v,'Sync now')();await v.page.waitForTimeout(300);await press(v,'Sync now')().catch(()=>{});await v.page.getByRole('button',{name:/Syncing/}).click({force:true}).catch(()=>{});await v.page.locator('dialog .exit').click();await v.page.waitForTimeout(6500);const t=await read(v.page);ok('Window closed while syncing: the result shows at the foot of the page',!t.window&&/Already up to date/.test(t.said),t);await v.page.screenshot({path:'shots/server-90-toast.png'})
  v.mode.access='hang';await acct(v);await says(v,'Sync now, no answer at all',press(v,'Sync now'),/the server did not answer/,{...Y,wait:21000})
  // An answer that could not be sent earlier
  v=await open('');v.mode.push='offline';await v.page.evaluate(()=>{db.mastered['0:9']=1;save()});await v.page.waitForTimeout(6500);await acct(v);ok('The window says it is not synced',/not synced/.test((await read(v.page)).window+await v.page.locator('#state').innerText()),await v.page.locator('#state').innerText());await v.page.screenshot({path:'shots/server-91-unsynced.png'})
  v.mode.push='ok';await says(v,'Sync now with an answer waiting',press(v,'Sync now'),/Synced at \d\d:\d\d\. Your latest answers are in your account/,Y);ok('The answer was sent',v.sent.includes('push'));ok('The mark is green again',(await v.page.locator('#state').innerText())==='Synced')
  // Newer progress on another device, both choices
  for(const [b,w] of [['Load the newer progress',/Done at .* This device now has the newer progress/],['Keep this device’s progress',/Done at .* This device’s progress is now the one in your account/]]){
   v=await open('');await acct(v);v.rev=9;await press(v,'Sync now')();await v.page.waitForTimeout(900);const t=await v.page.locator('dialog').innerText();ok('Newer progress elsewhere: the window says so and asks',/Newer progress was saved from another device/.test(t),t);await v.page.screenshot({path:'shots/server-92-newer.png'})
   if(b[0]==='L'){v.mode.pull='offline';await says(v,'…choosing without a connection',press(v,b),/no connection/,{...Y,wait:9000});v.mode.pull='ok'}
   await says(v,'…“'+b+'”',press(v,b),w,Y)}
  v=await open('');await acct(v);v.member=false;await says(v,'Sync now after the invitation was withdrawn',press(v,'Sync now'),/no active Danskdag invitation/,{windowIs:'Log in to Danskdag'})
  v=await open('');await v.page.evaluate(()=>client.auth.signOut({scope:'local'}));await v.page.waitForTimeout(500);ok('A login that ends by itself is announced',/Your login has ended/.test((await read(v.page)).said),await read(v.page))
 },
 async login(){
  const fill=async v=>{await v.page.fill('#email','learner@example.com');await v.page.fill('#pw','made-up-word')}
  let v=await open('',{signed:false});await acct(v);const title=(await read(v.page)).window;console.log('      the login window is called',title)
  await v.page.locator('#signButton').click();await v.page.waitForTimeout(300);ok('Log in with empty boxes: the browser points at the first',await v.page.evaluate(()=>document.activeElement.id==='email'&&!document.activeElement.validity.valid));await fill(v)
  v.mode.login={status:400,body:{code:'invalid_credentials',message:'Invalid login credentials'}};await says(v,'Log in with a wrong password',press(v,'Log in'),/Email or password didn’t match/)
  v.mode.login='offline';await says(v,'Log in without a connection',press(v,'Log in'),/no connection to the login server/,{wait:9000})
  v.mode.login='refused';await says(v,'Log in, the login server has a fault',press(v,'Log in'),/login server has a problem/,{wait:9000})
  v.mode.login={status:429,body:{code:'over_request_rate_limit',message:'Request rate limit reached'}};await says(v,'Log in, too many tries',press(v,'Log in'),/limit/)
  v.mode.login='ok';v.mode.pull='offline';await says(v,'Log in, but the progress cannot be read',press(v,'Log in'),/Could not reach your progress/,{wait:9000})
  v.mode.pull='ok';v.member=false;await says(v,'Log in without an invitation',press(v,'Log in'),/no active Danskdag invitation/)
  v.member=true;await fill(v);v.mode.login='slow';await says(v,'Log in, a slow server',press(v,'Log in'),/You are logged in as learner@example.com/,{wait:8000,windowIs:''})
  await acct(v);v.mode.logout='offline';await says(v,'Log out without a connection',press(v,'Log out'),/You are still logged in|You are logged out/,{wait:9000});if(!(await v.page.locator('dialog[open]').count())){console.log('      (without a connection, this device is logged out anyway)');v=await open('');await acct(v)}
  v.mode.logout='slow';await says(v,'Log out, a slow server',press(v,'Log out'),/You are logged out\. Your progress is in your account/,{wait:9000,windowIs:''})
  v=await open('');v.mode.push='offline';await v.page.evaluate(()=>{db.mastered['0:9']=1;save()});await v.page.waitForTimeout(6500);await acct(v);await says(v,'Log out with an answer that was never sent',press(v,'Log out'),/latest answers are not synced\. They wait on this device/,{wait:15000,windowIs:''})
 },
 async invites(){
  let v=await open('',{owner:true});await acct(v);const I={windowIs:'Invitations'}
  v.mode.list='offline';await says(v,'Manage invitations without a connection',press(v,'Manage invitations'),/could not be loaded: there is no connection/,{...I,wait:9000});v.mode.list='ok';await press(v,'Try again')();await v.page.waitForTimeout(600);ok('…Try again loads them',/friend@example.com/.test(await v.page.locator('#inviteList').innerText()),await v.page.locator('#inviteList').innerText())
  const to=async e=>v.page.fill('#invAddress',e)
  await to('new@example.com');await says(v,'Send invitation',press(v,'Send invitation'),/Invitation sent to new@example.com/,I);ok('The new person is on the list',/new@example.com/.test(await v.page.locator('#inviteList').innerText()))
  await to('late@example.com');v.mode.mail='slow';await says(v,'Send invitation, slow mail',press(v,'Send invitation'),/Invitation sent to late@example.com/,{...I,wait:8000})
  await to('x@example.com');v.mode.mail='refused';await says(v,'Invitation saved but the mail fails',press(v,'Send invitation'),/Invitation saved, but the email may not have been sent\. Press Resend/,I)
  await to('y@example.com');v.mode.invite='offline';await says(v,'Send invitation without a connection',press(v,'Send invitation'),/was not saved: there is no connection/,{...I,wait:9000});ok('The address is still in the box',await v.page.inputValue('#invAddress')==='y@example.com')
  v.mode.invite='refused';await says(v,'Send invitation, refused',press(v,'Send invitation'),/was not saved\. Check the email address/,{...I,wait:9000})
  v.mode={};await says(v,'Resend',press(v,'Resend'),/Invitation sent to friend@example.com/,I);await says(v,'Revoke',press(v,'Revoke'),/Access revoked for friend@example.com/,I);ok('Revoke asked first',/Revoke Danskdag/.test(v.asked||''),v.asked)
  v.mode.revoke='offline';await says(v,'Revoke without a connection',press(v,'Revoke'),/Access was not changed: there is no connection/,{...I,wait:9000});v.mode.list='slow';await press(v,'← Account')();await says(v,'Manage invitations, a slow server',press(v,'Manage invitations'),/Loading invitations/,I)
 },
 async ai(){
  const chat=async()=>{const v=await open('');await v.page.locator('#livHead').click();await v.page.waitForTimeout(400);return v}
  const ask=(v,q)=>async()=>{await v.page.fill('#livDrawer textarea',q);await v.page.locator('#livDrawer [data-send-ai]').first().click()}
  let v=await chat();await v.page.screenshot({path:'shots/server-80-chat.png'});const box=()=>v.page.evaluate(()=>document.querySelector('#livDrawer')?.innerText.replace(/\s+/g,' '))
  for(const [name,mode,want] of [['a good answer','ok',/plads nummer to/],['without a connection','offline',/connection|online|again/i],['the service is down',{status:503,body:{}},/not available right now/],['the limit is reached',{status:429,body:{}},/limit reached/i],['access withdrawn',{status:403,body:{}},/unavailable for this account/],['a fault on the server','refused',/has a problem just now/i]]){v.mode.chat=mode;const q='Hvad er ordstilling '+name+'?';await ask(v,q)();await v.page.waitForTimeout(600);const soon=await box();await v.page.waitForTimeout(1500);const t=await box(),keeps=mode==='ok'||await v.page.inputValue('#livDrawer textarea')===q;ok('Chat, '+name,want.test(t)&&keeps&&!/Liv is thinking/.test(t),t.slice(-400));console.log('      '+t.slice(-190));await v.page.screenshot({path:`shots/server-8${++n%10}-ai.png`});if(mode!=='ok'){const keep=await v.page.inputValue('#livDrawer textarea');console.log('      left in the box: '+keep)}}
  v.mode.chat='slow';await ask(v,'Hvad betyder dog?')();await v.page.waitForTimeout(800);const wait=await box();ok('Chat, a slow answer shows that Liv is working',/thinking|writing|…|Stop/i.test(wait.slice(wait.lastIndexOf('dog?'))),wait.slice(-200));await v.page.screenshot({path:'shots/server-89-slow.png'})
  // The other places that ask the AI
  for(const [hash,open] of [['lesson/5/writing'],['oral'],['writing'],['conversations/2']]){const v=await open0(hash);const b=await v.page.evaluate(()=>[...document.querySelectorAll('main button')].filter(b=>/AI|Liv|feedback/i.test(b.textContent)).map(b=>b.textContent.trim().replace(/\s+/g,' ')));console.log('      AI buttons at #'+hash+': '+b.join(' · '))}
 }
}
const open0=open
for(const [k,f] of Object.entries(jobs))if(!only||only===k){console.log('\n=== '+k);try{await f()}catch(e){bad++;console.log('STOPPED',e.stack.slice(0,600))}}
console.log('\n'+(bad?bad+' of '+n+' failed':'all '+n+' passed'));await browser.close();server.close();process.exitCode=bad?1:0
