# An ended login is announced; invitations say why something failed and offer a retry.
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
sub("client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'&&user)guest()})","client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'&&user){guest();if(!leaving)toast('Your login has ended. Log in again to sync your progress.')}})")
sub("async function logout(){\n","let leaving=false // while the learner logs out, or is turned away, which have words of their own\nasync function logout(){\n")
sub(" const {error}=await inTime(client.auth.signOut({scope:'local'})).catch(error=>({error}))\n"," leaving=true\n const {error}=await inTime(client.auth.signOut({scope:'local'})).catch(error=>({error}))\n leaving=false\n")
sub(" await client.auth.signOut({scope:'local'}).catch(()=>{})\n guest();account()\n"," leaving=true;await client.auth.signOut({scope:'local'}).catch(()=>{});leaving=false\n guest();account()\n")
# login: a choice that waits is shown at once
sub("if(fresh)toast('You are logged in as '+u.email+'. Your progress is '+(conflict?'not synced yet: open Account to choose.':'synced.'));if(dirty&&!conflict)save();","if(conflict)account();else if(fresh)toast('You are logged in as '+u.email+'. Your progress is loaded.');if(dirty&&!conflict)save();")
# invitations
sub("status.textContent=saved?'Invitation saved. Email delivery was not confirmed. Resend or share https://foshchii.com/dansk/#join directly.':'Could not update access. Check the email and try again.'}","if(list.isConnected)status.textContent=saved?'Invitation saved, but the email may not have been sent. Press Resend, or send them the address https://foshchii.com/dansk/ yourself.':serverProblem(e,action==='invite'?'The invitation was not saved':'Access was not changed','Check the email address and try again.')}")
sub("reset()\n }catch{if(list.isConnected)","reset()\n }catch(e){if(list.isConnected)")
sub(" try{\n let record=await membership('list')\n if(!record.owner)throw Error()\n if(!pending&&list.isConnected){display(record.people);status.textContent=message}\n }catch{if(!pending)status.textContent='Could not load invitations. Reopen this panel to try again.'}\n",""" async function load(){
 status.textContent=message||'Loading invitations…'
 try{
 let record=await membership('list')
 if(!record.owner)throw Error()
 if(!pending&&list.isConnected){display(record.people);status.textContent=message}
 }catch(e){if(!pending&&list.isConnected){status.textContent=serverProblem(e,'The invitations could not be loaded','Try again in a moment.');const again=document.createElement('button');again.type='button';again.className='action soft compact';again.textContent='Try again';again.onclick=()=>{list.replaceChildren();load()};list.replaceChildren(again)}}
 }
 await load()
""")
sub(" status.textContent=message||'Loading invitations…'\n function display","  function display")
sub("// What went wrong, in words for the learner, and what to do next.\nfunction syncProblem(e){\n const text=[e?.message,e?.cause?.message].join(' '),safe=' Your answers are safe on this device.'\n if(navigator.onLine===false||/fetch|network|load failed/i.test(text))return","""// What went wrong, in words for the learner, and what to do next.
const offline=e=>navigator.onLine===false||/fetch|network|load failed/i.test([e?.message,e?.cause?.message].join(' '))
const serverProblem=(e,what,next)=>what+(offline(e)?': there is no connection. Try again when you are online.':'. '+next)
function syncProblem(e){
 const text=[e?.message,e?.cause?.message].join(' '),safe=' Your answers are safe on this device.'
 if(offline(e))return""")
sub("else out.textContent=/fetch|network|load failed/i.test(error.message)?","else out.textContent=offline(error)?")
open(P,'w').write(s)
import re
open('/tmp/a.mjs','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
