import re
p='/home/claude/foshchii.github.io/dansk/index.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,b,new):
    "replace from the start of a up to the start of b"
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]

# ---- where the login is kept, and what state it is in
r("const guestKey='danskdag.v2',sessionKey='danskdag.account'\n","""const guestKey='danskdag.v2',sessionKey='danskdag.account'
// The login stays on this device. With "Keep me logged in" unticked it lasts only as long as this tab.
let staying=true
const loginStore={
 getItem:k=>localStorage.getItem(k)??sessionStorage.getItem(k),
 setItem(k,v){const [to,from]=staying?[localStorage,sessionStorage]:[sessionStorage,localStorage];to.setItem(k,v);from.removeItem(k)},
 removeItem(k){localStorage.removeItem(k);sessionStorage.removeItem(k)}
}
if(loginStore.getItem(sessionKey))staying=localStorage.getItem(sessionKey)!==null
function savedLogin(){try{return JSON.parse(loginStore.getItem(sessionKey))?.user||null}catch{return null}}
""")
r("busy=false,dirty=false,conflict=false,connecting=false,epoch=0\n","""busy=false,dirty=false,connecting=false,epoch=0
// Why an account's own record is open without a login: '' for a guest, 'ended' or 'unreachable'.
let away='',started=false
""")
r("el.disabled=connecting}if($('#state'))$('#state').textContent=msg}\n","""el.disabled=connecting}if($('#state'))$('#state').textContent=msg;loginBar()}
// The bar on top of every screen while nobody is logged in.
const loginWords={
 guest:['Not logged in','Your progress stays on this device, and the AI can’t answer.','Log in','account()'],
 ended:['Your login has ended','Your answers wait on this device.','Log in again','account()'],
 unreachable:['No connection to your account','Your answers wait on this device.','Try again','rejoin(true)']
}
function loginBar(){
 const bar=document.getElementById('loginBar')
 if(!bar)return
 const kind=user||connecting||(!started&&savedLogin())?'':away||'guest'
 if(bar.dataset.kind===kind)return
 bar.dataset.kind=kind;bar.hidden=!kind;document.documentElement.classList.toggle('loggedOut',!!kind)
 const [what,means,label,act]=loginWords[kind]||[]
 bar.innerHTML=kind?'<p><strong>'+what+'</strong> <span>'+means+'</span></p><button type=button onclick="'+act+'">'+label+'</button>':''
}
""")
r("localStorage.setItem(localKey,JSON.stringify(db))\nif(!user)return\ndirty=true;localStorage.setItem(localKey+'.dirty','1')\nif(conflict)return\n","""localStorage.setItem(localKey,JSON.stringify(db))
if(localKey!==guestKey){dirty=true;localStorage.setItem(localKey+'.dirty','1')}
if(!user)return
""")
r("if(!user||busy||conflict||!dirty)return sending","if(!user||busy||!dirty)return sending")
r("""if(error?.code==='23505'||(!error&&!data)){conflict=true;dirty=true;state('Newer cloud progress found');return}
if(error)throw error
""","""if(error?.code==='23505'||(!error&&!data)){
 // Another device saved something in the meantime. Put the two together, and send the result.
 const newer=await pull(uid)
 if(ticket!==epoch)return
 if(!newer||newer.revision===rev)throw Error('refused')
 joinProgress(db,newer.progress);revision=newer.revision;dirty=true;syncFault=null
 localStorage.setItem(localKey,JSON.stringify(db));localStorage.setItem(localKey+'.rev',revision);return
}
if(error)throw error
""")
r("busy=false;if(dirty&&!conflict&&status==='Saving…')","busy=false;if(dirty&&status==='Saving…')")

cut("async function connect(u,importGuest=false,fresh=false){","const clockNow=","""// Puts two records of one learner together, so that nothing done in either is lost. "mine" is changed in place, because
// the open screen may be working with parts of it. "apart" says that the two have no past in common, so counts add up.
function joinProgress(mine,other,apart=false){
 const isMap=x=>!!x&&typeof x==='object'&&!Array.isArray(x),seen=['draft']
 if(!isMap(other))return mine
 const map=(a,b,pick,skip)=>{for(const [k,v] of Object.entries(isMap(b)?b:{}))if(!skip?.(k))a[k]=a[k]==null?v:pick?pick(a[k],v):a[k]}
 const part=(a,b,name,pick,skip)=>{if(isMap(b[name]))map(a[name]=isMap(a[name])?a[name]:{},b[name],pick,skip)}
 const top=(names,pick)=>names.forEach(n=>{seen.push(n);part(mine,other,n,pick)})
 const size=x=>Object.keys(x?.locked||{}).length+Object.keys(x?.answers||{}).length
 const most=(x,y)=>y>x?y:x
 // Of two review dates, the one that was practised last counts.
 const studied=x=>Date.parse(x?.date)-[0,1,3,7,14,30][x?.n??x?.level??0]*864e5||0
 const later=(x,y)=>studied(y)>studied(x)?y:x
 top(['wins','mastered','errors','saved','checks'])
 top(['due','cards'],later)
 top(['vocabulary'],(x,y)=>studied(y)>studied(x)?{...y,meaning:y.meaning||x.meaning}:x)
 top(['formScores','chartPractice','trafficPractice'],(x,y)=>x||y)
 top(['activity'],(x,y)=>[...new Set([...x,...y])])
 top(['paperScores'],(x,y)=>y.total>x.total?y:x)
 top(['runs'],(x,y)=>x!==r&&size(y)>size(x)?y:x)
 if(isMap(other.course)){
  const a=mine.course=isMap(mine.course)?mine.course:{},b=other.course
  part(a,b,'done');part(a,b,'tests',most);part(a,b,'missed');part(a,b,'steps',most,k=>a.done?.[k]&&a.steps?.[k]==null)
  a.last=most(a.last||0,b.last||0)
 }
 if(isMap(other.convo)){
  const a=mine.convo=isMap(mine.convo)?mine.convo:{},b=other.convo
  part(a,b,'solved');part(a,b,'retry');part(a,b,'steps',most);a.last??=b.last
 }
 if(isMap(other.lillevig)){
  const a=mine.lillevig=isMap(mine.lillevig)?mine.lillevig:{},b=other.lillevig
  for(const n of ['lit','signals','bottles'])part(a,b,n,(x,y)=>y?.seen>x?.seen?y:x)
  part(a,b,'rounds');part(a,b,'partial')
  a.pairs=apart?(Number(a.pairs)||0)+(Number(b.pairs)||0):most(Number(a.pairs)||0,Number(b.pairs)||0)
  a.at??=b.at;a.ears||=!!b.ears;a.pilot||=!!b.pilot
 }
 if(isMap(other.liv)){
  const a=mine.liv=isMap(mine.liv)?mine.liv:{},b=other.liv
  part(a,b,'days',(x,y)=>{map(x,y,(m,n)=>m.map((v,i)=>apart?v+(n[i]||0):most(v,n[i]||0)));return x})
  a.days??={}
  const mineLeft=new Map(),log=Array.isArray(a.log)?a.log:[]
  if(!apart)for(const x of log){const k=JSON.stringify(x);mineLeft.set(k,(mineLeft.get(k)||0)+1)}
  const extra=(Array.isArray(b.log)?b.log:[]).filter(x=>{const k=JSON.stringify(x),n=mineLeft.get(k)||0;if(n)mineLeft.set(k,n-1);return !n})
  a.log=[...log,...extra].sort((x,y)=>String(x[0]).localeCompare(String(y[0]))).slice(-300)
 }
 // Results, the newest first. Their own number holds the time; older ones without a number keep their order.
 if(Array.isArray(other.history)){
  const name=h=>h?.sheet||JSON.stringify(h),time=h=>parseInt(String(h?.sheet||'').split('-')[0],36)||0,mineToo=mine.history||=[],known=new Set(mineToo.map(name)),rest=other.history.filter(h=>h&&!known.has(name(h))),out=[]
  const left=mineToo.slice()
  while(left.length||rest.length)out.push(!left.length||(rest.length&&time(rest[0])>time(left[0]))?rest.shift():left.shift())
  mineToo.splice(0,mineToo.length,...out)
 }
 if(!daily&&isMap(other.day)&&(!mine.day||other.day.date>mine.day.date||(other.day.date===mine.day.date&&other.day.done?.length>mine.day.done?.length)))mine.day=other.day
 const open=x=>x?.keys?.length>x?.done?.length
 if(daily!=='set'&&open(other.focus)&&!open(mine.focus))mine.focus=other.focus
 for(const [k,v] of Object.entries(other))if(![...seen,'course','convo','lillevig','liv','history','day','focus'].includes(k))mine[k]??=v
 return mine
}
// Written texts stay on this device. When both records hold a text for the same task, the learner keeps the two in one.
function joinDrafts(mine,other){
 for(const [k,v] of Object.entries(other||{})){
  const old=mine[k]
  if(k==='quizSheets'||k.endsWith('-versions'))mine[k]=[...(Array.isArray(v)?v:[]),...(Array.isArray(old)?old:[])].slice(0,k==='quizSheets'?sheetLimit:5)
  else if(old==null||old==='')mine[k]=v
  else if(typeof v==='string'&&typeof old==='string'&&v.trim()&&!old.includes(v.trim())&&/\\s/.test(v.trim()))mine[k]=v.includes(old.trim())?v:old.trimEnd()+'\\n\\n— Written while logged out —\\n\\n'+v
 }
 return mine
}
// What a device holds from practice without an account: its points, or 0 for other traces, or null for nothing.
function guestWork(){
 const was=db,g=readDB(guestKey)
 db=g
 try{
  const points=xp(),traces=g.history.length+Object.keys(g.errors).length+[g.runs,g.cards,g.vocabulary,g.course?.steps,g.formScores,g.convo?.retry].reduce((n,x)=>n+Object.keys(x||{}).length,0)+Object.values(g.draft).filter(x=>typeof x==='string'&&/\\s/.test(x.trim())).length
  return points||traces?points:null
 }finally{db=was}
}
async function connect(u,{add=false,fresh=false}={}){
let permission=await membership()
if(!permission.member)return denyMembership()
let data=await pull(u.id)
const place=keepPlace()
isInviteOwner=permission.owner===true;activeTutor=null;accessTask=null
sessionStorage.removeItem('danskdag.profile.'+u.id+'.tutor')
epoch++;user=u;away='';localKey='danskdag.profile.'+u.id
const local=readDB(localKey),cloud={...readDB('danskdag.empty'),...data?.progress,draft:local.draft}
dirty=!!localStorage.getItem(localKey+'.dirty');revision=data?.revision||0
db=!dirty?cloud:data&&Number(localStorage.getItem(localKey+'.rev')||0)!==revision?joinProgress(local,cloud):local
const added=add&&guestWork()!==null
if(added){
 const g=readDB(guestKey)
 joinProgress(db,g,true);joinDrafts(db.draft,g.draft);dirty=true
 // It now belongs to this account, so the next person who logs in here isn't offered it. One copy stays, to be safe.
 localStorage.setItem(guestKey+'.added',localStorage.getItem(guestKey))
 localStorage.setItem(guestKey,JSON.stringify({lillevig:{pilot:true,ears:!!g.lillevig?.ears}}))
}
localStorage.setItem(localKey,JSON.stringify(db))
localStorage.setItem(localKey+'.rev',revision);localStorage.setItem('danskdag.known','1')
connecting=false;state('Synced')
dialog.close();returnTo(place);companion?.update();reopenChat(place);if(view==='map')companion?.greet(true)
if(fresh)toast('You are logged in as '+u.email+'. '+(added?'The progress from this device is now in your account.':'Your progress is loaded.'))
if(dirty)save();if(inviteRequested&&isInviteOwner)showInvites();inviteRequested=false
}
// Where the learner is, with what they have typed, so that logging in brings them back to the same exercise.
function keepPlace(){
 if(!routed)return null
 const chat=$('#livDrawer:not([hidden]) [data-query]'),asks=[...main.querySelectorAll('.askNow')],asking=asks.findIndex(b=>b.getAttribute('aria-expanded')==='true')
 return {hash:location.hash,typed:typedFields().map(x=>x.value),chat:chat?chat.value:null,asking,question:asking<0?'':asks[asking].closest('.askWrap,.practiceTools')?.querySelector('[data-query]')?.value||main.querySelector('.askWrap [data-query]')?.value||''}
}
const typedFields=()=>[...main.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea')].filter(x=>!x.closest('.aiTutor'))
function returnTo(place){
 if(!place||!place.hash)return home()
 openStudyLink()
 const fields=typedFields()
 if(fields.length===place.typed.length)fields.forEach((x,i)=>{if(place.typed[i]&&!x.value&&!x.disabled){x.value=place.typed[i];x.dispatchEvent(new Event('input',{bubbles:true}))}})
}
function reopenChat(place){
 if(!place)return
 if(place.chat!=null)companion?.open()
 const button=main.querySelectorAll('.askNow')[place.asking]
 if(!button)return
 button.click()
 const ask=main.querySelector('.askWrap [data-query]')
 if(ask&&place.question){ask.value=place.question;ask.oninput?.()}
}
// Newer progress from another device, with nothing unsent here: it takes the place of this device's copy.
function takeNewer(data){
 db={...readDB('danskdag.empty'),...data.progress,draft:db.draft};revision=data.revision
 localStorage.setItem(localKey,JSON.stringify(db));localStorage.setItem(localKey+'.rev',revision);state('Synced')
 returnTo(keepPlace())
}
async function refreshProgress(force=false){
if(!user||busy||dirty||dialog.open||(!force&&($('main textarea')||$('#livDrawer:not([hidden])')||r?.end)))return
let uid=user.id,rev=revision,here=epoch
try{let access=await membership();if(here!==epoch)return;if(!access.member)return denyMembership();let data=await pull(uid);if(here!==epoch||dirty||busy||revision!==rev||dialog.open)return;if(!data||data.revision===rev){state('Synced');return}
takeNewer(data);toast('Newer progress from another device is loaded.')
}catch{state('Saved on this device · not synced')}
}
// The login ended by itself. The exercise and its record stay open, and what is done now waits for the next login.
function lapse(){
 activeTutor=null;accessTask=null;isInviteOwner=false;epoch++;clearTimeout(syncTimer);busy=connecting=false
 user=null;away='ended';state('Login ended');companion?.update()
 if(dialog.open)dialog.close()
 toast('Your login has ended. Log in again to sync your progress and use the AI. Your answers wait on this device.')
}
// The login is saved here, but the server can't be reached. The learner goes on with this device's copy.
function hold(u){
 connecting=false
 if(away)return state('No connection')
 epoch++;user=null;away='unreachable';localKey='danskdag.profile.'+u.id;db=readDB(localKey);dirty=!!localStorage.getItem(localKey+'.dirty')
 state('No connection');returnTo(keepPlace());companion?.update()
}
let signing=false
async function rejoin(asked=false){
 if(user||connecting||signing||!client)return
 connecting=true;state('Loading…')
 try{
  const {data,error}=await client.auth.getSession()
  if(data.session)await inTime(connect(data.session.user))
  else if(savedLogin())throw error||Error('network')
  else{connecting=false;if(away)away='ended';state('Login ended');if(asked)account()}
 }catch{connecting=false;const u=savedLogin();if(u)hold(u);else state('Guest');if(asked)toast('Still no connection to your account. Your answers wait on this device.')}
}
""")

# ---- the login window
i=s.index("function account(){\n");j=s.index("dialog.showModal()\n}\n",i)
old=s[i:j]
assert "authenticateLearner(event)" in old and "resolveSync(false)" in old
new="""function account(welcome=false){
const points=user?null:guestWork()
dialog.innerHTML=exitBtn+(user?`<h2>Your account</h2>${isInviteOwner?btn('Manage invitations','showInvites()','primary gap'):''}<p class=small>AI is included with your approved account. No separate code is needed.</p><p class=gap>${esc(user.email)}</p><p id=state class=tag>${status}</p><p class="small gap">Answers, mistakes, XP and results sync to your Mindgarden account. Writing drafts stay on this device.</p>${btn('Sync now','manualSync()','primary','id=syncNow')}<p id=syncSaid role=status></p>${btn('Log out','logout()','soft gap','id=logoutNow')}<div id=err role=alert></div>`:`<h2>${welcome===true?'Welcome back. You are logged out':away==='ended'?'Your login has ended':'Log in to Danskdag'}</h2><p>${welcome===true||away?'Log in to see your progress and use the AI.':'Use the Mindgarden email that received your invitation.'} ${away?'Your answers wait on this device.':'Logged out, your progress stays on this device, and the AI can’t answer.'}</p><form method="post" onsubmit="authenticateLearner(event)"><label for=email>Email</label><input id=email name=email autocapitalize=none spellcheck=false type=email autocomplete=username required><label for=pw>Password</label><input id=pw name=password type=password autocomplete=current-password required><label><input type=checkbox onchange="document.getElementById('pw').type=this.checked?'text':'password'"> Show password</label><label><input type=checkbox id=stay checked> Keep me logged in on this device</label><small class=stayNote>Untick it on a shared computer.</small>${points===null?'':`<label><input type=checkbox id=import checked> Add the progress made on this device without an account${points?' · '+points+' XP':''}</label>`}<p id=err role=alert></p><div class="row wrap gap"><button class="action primary" id=signButton>Log in</button>${btn(away?'Not now':'Continue without an account','dialog.close()','link','type=button')}</div></form><details class="gap" ${welcome===true||away?'':'open'}><summary style="cursor:pointer;font-weight:700">Invited for the first time or forgot your password?</summary><p>For a new invitation, register in Mindgarden with the invited email, confirm it and log in here within seven days. Existing users can choose Forgot password in Mindgarden.</p><a class="action soft" href="https://mindgarden.foshchii.com/" rel="noopener noreferrer" target="_blank">Open Mindgarden ↗</a></details>`)
if(!dialog.open)"""
s=s[:i]+new+s[j:]
r("""dialog.showModal()
}
// Sends what this device still has, or else asks whether another device saved something newer.
""","""dialog.showModal()
}
// Someone who arrives without a login is asked once a visit. Closing the window means going on without an account.
function offerLogin(){
 if(user||connecting||away||dialog.open||sessionStorage.getItem('danskdag.asGuest'))return
 dialog.addEventListener('close',()=>sessionStorage.setItem('danskdag.asGuest','1'),{once:true})
 if(localStorage.getItem('danskdag.known'))return account(true)
 dialog.innerHTML=exitBtn+'<h2>Log in to keep your progress</h2><p>Without an account, your progress stays on this device, and the AI can’t answer.</p><div class="row wrap gap">'+btn('Log in','account()','primary','id=offerLogin')+btn('Continue without an account','dialog.close()','link')+'</div><p class="small gap">Accounts are by invitation.</p>'
 dialog.showModal()
}
// Questions for someone who has just arrived. They come one after the other, each when the window before it is closed,
// so add a new one to this list instead of opening it on its own.
const arrival=[offerLogin]
async function welcome(){
 for(const ask of arrival){
  ask()
  if(dialog.open)await new Promise(done=>dialog.addEventListener('close',done,{once:true}))
 }
}
// Sends what this device still has, or else looks for something newer from another device.
""")
cut(" if(dirty){await push();","async function manualSync(){",""" if(dirty){
  for(let n=0;dirty&&n<3;n++){await push();clearTimeout(syncTimer);if(syncFault)break}
  if(dirty)throw syncFault||Error('failed')
  return 'saved'
 }
 const rev=revision,access=await membership()
 if(!access.member){await denyMembership();return 'refused'}
 const data=await pull(user.id)
 if(data&&data.revision!==rev){takeNewer(data);return 'newer'}
 state('Synced')
 return 'same'
}
""")
r("let said,kind='good'\n try{const done=await inTime(syncAll());await seen;said=done==='saved'?","let said,kind='good',done\n try{done=await inTime(syncAll());await seen;said=done==='newer'?'Loaded at '+clockNow()+'. This device now has the newer progress from your other device.':done==='saved'?")
r("catch(e){await seen;kind='bad';said=syncProblem(e);if(here===epoch&&!conflict)state(","catch(e){await seen;kind='bad';said=syncProblem(e);if(here===epoch)state(")
r(" if(conflict)return account()\n if(!button.isConnected||!dialog.open)return toast(said)\n"," if(done==='newer'){account();return tellSync(kind,said)}\n if(!button.isConnected||!dialog.open)return toast(said)\n")
r("inc=$('#import').checked\nif(!client){out.textContent='Sign-in service unavailable. Reload to try again.';return}\nsubmit.disabled=true;","add=!!$('#import')?.checked\nif(!client){out.textContent='The login service is unavailable. Reload to try again.';return}\nstaying=$('#stay').checked;signing=true;submit.disabled=true;")
r("await connect(data.user,inc,true)}","await connect(data.user,{add,fresh:true})}")
r("finally{submit.disabled=false;submit.textContent='Log in'}","finally{signing=false;submit.disabled=false;submit.textContent='Log in'}")
r("busy=dirty=conflict=connecting=false;user=null;localKey=guestKey;db=readDB(guestKey);state('Guest');","busy=dirty=connecting=false;user=null;away='';localKey=guestKey;db=readDB(guestKey);state('Guest');")
r("if(dirty&&!conflict)await inTime(push()).catch(()=>{})","if(dirty)await inTime(push()).catch(()=>{})")
r(" leaving=bye\n const {error}="," leaving=bye;localStorage.setItem('danskdag.left',Date.now());sessionStorage.setItem('danskdag.asGuest','1')\n const {error}=")
r("storage:sessionStorage,detectSessionInUrl:false}})\n","storage:loginStore,detectSessionInUrl:false}})\n")
r("client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'&&user){guest();leaving?leaving():toast('Your login has ended. Log in again to sync your progress.')}})\n","""client.auth.onAuthStateChange((event,session)=>{
 if(event==='SIGNED_OUT'&&user){
  if(leaving){guest();leaving()}
  else if(Date.now()-localStorage.getItem('danskdag.left')<15000){guest();toast('You logged out in another tab.')}
  else lapse()
 }
 // Logged in from another tab of this browser.
 else if(event==='SIGNED_IN'&&session&&!user&&!connecting&&!signing)setTimeout(rejoin)
})
""")
r("""try{let {data}=await client.auth.getSession();if(data.session){connecting=true;state('Loading…');await connect(data.session.user)}}catch{connecting=false;state('Guest');if(!user){account();$('#err').textContent='Cloud unavailable. You can practise as a guest.'}}
}
window.addEventListener('online',()=>dirty?push():refreshProgress())
""","""if(savedLogin())await rejoin()
}
window.addEventListener('online',()=>away?rejoin():dirty?push():refreshProgress())
""")
r("document.addEventListener('visibilitychange',()=>{if(document.hidden)push();else refreshProgress()})","""// A tab that was left open for hours is a new visit.
let hiddenAt=0
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();push();return}
 if(user)return refreshProgress()
 if(away)return rejoin()
 if(started&&hiddenAt&&Date.now()-hiddenAt>4*36e5&&!r?.end&&!dialog.open){sessionStorage.removeItem('danskdag.asGuest');welcome()}
})""")
# ---- start of the page
r("<body><header></header>","<body><div id=loginBar role=region aria-label=\"Login\" hidden></div><header></header>")
r("if(!sessionStorage.getItem(sessionKey))land()\n","if(!savedLogin()){started=true;loginBar();land();welcome()}\n")
r("sdk.onload=async()=>{await initAuth();land()}\n","sdk.onload=async()=>{await initAuth();begin()}\n")
r("sdk.onerror=()=>{land();state('Login service unavailable');if($('#signButton'))$('#err').textContent='Sign-in library blocked. Allow cdn.jsdelivr.net and reload.'}","sdk.onerror=()=>{const u=savedLogin();if(u)hold(u);begin();state('Login service unavailable');if($('#signButton'))$('#err').textContent='The login library is blocked. Allow cdn.jsdelivr.net and reload.'}")
r("const sdk=document.createElement('script')\n","// With a saved login, the page waits for it before it opens its address or asks anything.\nfunction begin(){if(started)return;started=true;loginBar();land();welcome()}\n\nconst sdk=document.createElement('script')\n")
r("if(!signed&&(user||sessionStorage.getItem('danskdag.account')||view!=='map'","if(!signed&&(user||savedLogin()||dialog.open||view!=='map'")
# ---- the AI, for someone without a login
r("kept=!who&&user?host","kept=!who||away?host")
r("'<h2>Hej!</h2><p>'+(user?'Ask me about a word, a rule or an answer.':'I can answer here once you are signed in. Accounts are by invitation.')+'</p>')+","(user?'<h2>Hej!</h2><p>Ask me about a word, a rule or an answer.</p>':'<h2>Log in to use AI</h2><p>I can answer once you are logged in, and you stay at the same exercise. Accounts are by invitation.</p>'))+")
r("go('signin','Sign in','primary')","go('signin','Log in','primary')")
r("""${tutorLive?'<button type=button data-send-ai aria-label="'+(user?'Send message':'Sign in to send')+'" title="'+(user?'Send message':'Sign in to send')+'">""","""${tutorLive&&user?'<button type=button data-send-ai aria-label="Send message" title="Send message">""")
r("(user?'Ctrl / ⌘ + Enter to send':'Sign in to send · Invite required')","(user?'Ctrl / ⌘ + Enter to send':'No account? Copy it into another AI chat.')")
r("""</small>':''}</details>`
 const get=""","""</small>':''}</details>`
 // Said before anything is typed, and the way in is the first button.
 if(!user&&!isLiv)host.querySelector('.chatBar').insertAdjacentHTML('afterend','<div class=aiLogin><p><strong>Log in to use AI</strong><br>You stay at this exercise. Accounts are by invitation.</p><button type=button class="action primary compact" onclick="account()">Log in</button></div>')
 const get=""")
r("Each send uses your allowance and shares","${user?'Each send uses your allowance and shares") if False else None
r("btn('Member sign-in','account()','soft compact')","btn('Log in to use AI','account()','soft compact')")
r("throw Error('Sign in with an invited account.')","throw Error('Log in with an invited account.')")
r("throw Error('Sign in again.')","throw Error('Log in again.')")
r("'Sign in for AI'","'Log in to use AI'")
# ---- the bar stays in view, so what is brought onto the screen keeps clear of it
r("const top=parts[0].getBoundingClientRect().top,","const bar=document.getElementById('loginBar').offsetHeight,top=parts[0].getBoundingClientRect().top-bar,")
r("const by=top<8?top-16:low>room?Math.min(low-room,top-16):0","const by=top<8?top-16:low>room?Math.min(low-room,top-16):0")
open(p,'w').write(s)
print('done')
