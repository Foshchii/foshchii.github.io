# Sync now, login and logout say what happened. Back closes an open window. Wrong question numbers can't be reached.
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# --- sending progress: others can wait for the one under way, and hear why it failed
sub("async function push(){\nif(!user||busy||conflict||!dirty)return\n","""// The request under way, so that Sync now and Log out can wait for it, and why the last one failed.
let sending=Promise.resolve(),syncFault=null
function push(){
if(!user||busy||conflict||!dirty)return sending
return sending=sendProgress()
}
async function sendProgress(){
""")
sub("if(!dirty){localStorage.removeItem(localKey+'.dirty');state('Synced')}\n}catch{if(ticket===epoch){dirty=true;state('Saved locally · retry sync')}}","syncFault=null\nif(!dirty){localStorage.removeItem(localKey+'.dirty');state('Synced')}\n}catch(e){if(ticket===epoch){syncFault=e;dirty=true;state('Saved on this device · not synced')}}")
sub("}catch{state('Offline · saved on device')}","}catch{state('Saved on this device · not synced')}")
i=s.index("async function resolveSync(local){"); j=s.index("function account(){",i)
s=s[:i]+"""async function resolveSync(local){
 const here=epoch,buttons=dialog.querySelectorAll('button:not(.exit)'),text=local?'This device’s progress is now the one in your account.':'This device now has the newer progress.'
 buttons.forEach(b=>b.disabled=true);tellSync('',local?'Saving this device’s progress…':'Loading the newer progress…')
 let data
 try{data=await inTime(pull(user.id))}catch(e){
  if(here!==epoch)return
  buttons.forEach(b=>b.disabled=false);tellSync('bad',syncProblem(e));return
 }
 if(here!==epoch)return
 revision=data?.revision||0
 if(!local){db={...readDB('danskdag.empty'),...data?.progress,draft:db.draft};dirty=false;localStorage.removeItem(localKey+'.dirty')}
 conflict=false;localStorage.setItem(localKey+'.rev',revision);localStorage.setItem(localKey,JSON.stringify(db));state('Synced')
 if(local){save();clearTimeout(syncTimer);await push()}
 if(here!==epoch)return
 home();account();if(conflict)return
 if(dirty)tellSync('bad',syncProblem(syncFault));else tellSync('good','Done at '+clockNow()+'. '+text)
}
const clockNow=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
// A request that gets no answer counts as failed after twenty seconds.
function inTime(work){let timer;return Promise.race([work,new Promise((_,no)=>timer=setTimeout(()=>no(Error('timeout')),20000))]).finally(()=>clearTimeout(timer))}
// What went wrong, in words for the learner, and what to do next.
function syncProblem(e){
 const text=[e?.message,e?.cause?.message].join(' '),safe=' Your answers are safe on this device.'
 if(navigator.onLine===false||/fetch|network|load failed/i.test(text))return 'Not synced: there is no connection.'+safe+' Try again when you are online.'
 if(/timeout/i.test(text))return 'Not synced: the server did not answer.'+safe+' Try again in a moment.'
 if(/jwt|token|expired/i.test(text))return 'Not synced: your login has ended.'+safe+' Log out, and log in again.'
 return 'Not synced: the server could not do it just now.'+safe+' Try again in a moment.'
}
function tellSync(kind,text){const out=$('#syncSaid');if(out){out.className=kind?'note '+kind:'small';out.textContent=text}}
// One line at the foot of the page, for what happens without a window of its own.
let toastTimer
function toast(text){
 const box=document.getElementById('toast');clearTimeout(toastTimer)
 box.textContent=text;box.classList.add('on');toastTimer=setTimeout(()=>box.classList.remove('on'),6000)
}
"""+s[j:]
sub("""<p id=state class=tag>${status}</p><p class="small gap">""","""<p id=state class=tag>${status}</p><p class="small gap">""")
sub("""${conflict?'<p>Choose the progress to keep. This replaces the other copy.</p>'+btn('Load cloud progress','resolveSync(false)','primary')+btn('Use this device instead','resolveSync(true)','soft gap'):btn('Sync now','manualSync()','primary')}${btn('Log out','logout()','soft gap')}<div id=err></div>`""","""${conflict?'<p><b>Newer progress was saved from another device.</b> Choose the one to keep. It replaces the other.</p>'+btn('Load the newer progress','resolveSync(false)','primary')+btn('Keep this device’s progress','resolveSync(true)','soft gap'):btn('Sync now','manualSync()','primary','id=syncNow')}<p id=syncSaid role=status></p>${btn('Log out','logout()','soft gap','id=logoutNow')}<div id=err role=alert></div>`""")
i=s.index("async function manualSync(){"); j=s.index("async function authenticateLearner(ev){",i)
s=s[:i]+"""// Sends what this device still has, or else asks whether another device saved something newer.
async function syncAll(){
 clearTimeout(syncTimer);await sending
 if(dirty){await push();if(dirty&&!conflict)throw syncFault||Error('failed');return 'saved'}
 const rev=revision,access=await membership()
 if(!access.member){await denyMembership();return 'refused'}
 const data=await pull(user.id)
 if(data&&data.revision!==rev){conflict=true;state('Newer cloud progress found')}
 else state('Synced')
 return 'same'
}
async function manualSync(){
 const button=$('#syncNow'),here=epoch
 if(!user||!button||button.getAttribute('aria-disabled')==='true')return
 button.setAttribute('aria-disabled','true');button.textContent='Syncing…';tellSync('','Checking with the server…')
 const slow=setTimeout(()=>tellSync('','Still waiting for the server. Your answers are safe on this device.'),5000)
 let said,kind='good'
 try{const done=await inTime(syncAll());said=done==='saved'?'Synced at '+clockNow()+'. Your latest answers are in your account.':'Already up to date. Checked at '+clockNow()+'.'}
 catch(e){kind='bad';said=syncProblem(e);if(here===epoch&&!conflict)state('Saved on this device · not synced')}
 clearTimeout(slow)
 if(here!==epoch)return
 if(conflict)return account()
 if(!button.isConnected||!dialog.open)return toast(said)
 button.removeAttribute('aria-disabled');button.textContent=kind==='bad'?'Try again':'Sync now';tellSync(kind,said)
}
"""+s[j:]
# --- login and logout
sub("dialog.close();home();companion?.update();companion?.greet(true);","dialog.close();home();companion?.update();companion?.greet(true);if(fresh)toast('You are logged in as '+u.email+'. Your progress is '+(conflict?'not synced yet: open Account to choose.':'synced.'));")
sub("async function connect(u,importGuest=false){\n","async function connect(u,importGuest=false,fresh=false){\n")
sub("await connect(data.user,inc)}","await connect(data.user,inc,true)}")
i=s.index("async function logout(){"); j=s.index("async function initAuth(){",i)
s=s[:i]+"""async function logout(){
 const button=$('#logoutNow'),out=$('#err')
 if(button.disabled)return
 button.disabled=true;button.textContent='Logging out…';out.textContent=''
 clearTimeout(syncTimer);await sending
 if(dirty&&!conflict)await inTime(push()).catch(()=>{})
 const left=dirty
 const {error}=await inTime(client.auth.signOut({scope:'local'})).catch(error=>({error}))
 if(error){button.disabled=false;button.textContent='Log out';out.textContent='You are still logged in: the server could not be reached. Try again when you are online.';return}
 if(user)guest()
 toast('You are logged out. '+(left?'Your latest answers are not synced. They wait on this device for your next login.':'Your progress is in your account. New answers stay on this device.'))
}
"""+s[j:]
sub("catch{out.textContent='Could not finish connecting to cloud progress. Check your connection and retry.'}","catch{out.textContent='Could not reach your progress. Check your connection and try again.'}")
sub("else out.textContent=error.message;return}","else out.textContent=/fetch|network|load failed/i.test(error.message)?'There is no connection to the login server. Check your connection and try again.':error.status>=500?'The login server has a problem just now. Try again in a moment.':error.message;return}")
sub(" if(error||!data)throw Error('Could not verify access. Try again in a moment.')"," if(error||!data)throw Error('Could not verify access. Try again in a moment.',{cause:error})")
# --- toast
sub("/* Liv lives outside the exercise renderer so a chat can stay mounted. */","#toast{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translate(-50%,20px);z-index:95;width:max-content;max-width:min(560px,calc(100vw - 32px));padding:13px 20px;border-radius:16px;background:#213054;color:#fff;box-shadow:0 10px 30px #0005;font-size:15px;line-height:1.45;opacity:0;visibility:hidden;transition:opacity .2s,transform .2s,visibility 0s .2s}\n#toast.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .2s,transform .2s}\n@media(prefers-reduced-motion:reduce){#toast,#toast.on{transition:none}}\n#syncSaid:not(:empty){margin:12px 0 0}\n#syncNow[aria-disabled=true]{opacity:.7;cursor:progress}\n/* Liv lives outside the exercise renderer so a chat can stay mounted. */")
sub("companion=mountLiv()","document.body.insertAdjacentHTML('beforeend','<div id=toast role=status></div>')\ncompanion=mountLiv()")
# --- Back closes an open window; a question number from another paper can't be opened
sub(" const place=location.hash.slice(1),[page,number,part]=place.split('/'),i=number-1\n"," // A window that belongs to the screen before would otherwise stay on top of this one.\n if(dialog.open)dialog.close()\n companion?.close(false)\n const place=location.hash.slice(1),[page,number,part]=place.split('/'),i=number-1\n")
sub("function jump(i){if(r?.end&&Date.now()>=r.end)return clock();dialog.close();","function jump(i){if(!r||i<a||i>=b)return;if(r.end&&Date.now()>=r.end)return clock();dialog.close();")
sub("pos=r.pos;if(id===5)delete r.end;","if(k<4&&!(r.pos>=a&&r.pos<b))r.pos=a\npos=r.pos;if(id===5)delete r.end;")
open(P,'w').write(s)
import re
open('/tmp/a.mjs','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
