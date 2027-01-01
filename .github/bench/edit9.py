# Liv's pop-up is a chat. Practice, review and history get pages of their own.
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
def cut(a,b,new,keep_end=True):
    global s
    i=s.index(a); assert s.count(a)==1,a; j=s.index(b,i); s=s[:i]+new+s[j if keep_end else j+len(b):]
# tidy the builder
sub("if(at===drag.at&&drag.slot.isConnected)return","if(at===drag.at&&(drag.slot.isConnected||at===null&&drag.from<0))return")
sub("c.className='action soft compact '+kind","c.className='action soft compact wordTile '+kind")
sub(".wordBuilder:has(.wordTile:disabled) :is(.talkPool,.wordTools){display:none}",".wordBuilder:has(.wordTile:disabled) :is(.talkPool,.wordTools,.talkLine:has(small)){display:none}")
# header on the smallest phones
sub("@media(max-width:340px){.stats:has(#livHead){gap:4px}.star{padding:0 5px;gap:3px}.star svg{width:16px}}","@media(max-width:360px){.stats:has(#livHead){gap:4px}.star{padding:0 5px;gap:3px}.star svg{width:16px}}\n@media(max-width:330px){.star{font-size:13px;padding:0 4px}nav .logo{margin-right:4px}}")
# --- styles
sub('#livDrawer{width:min(410px,calc(100vw - 32px));max-height:calc(100dvh - 40px);display:flex','#livDrawer{width:min(480px,calc(100vw - 32px));height:min(760px,calc(100dvh - 40px));display:flex')
cut('.livTabs{display:flex;padding:5px 10px 0','#companion p{color:inherit;line-height:1.55}','')
cut('.livPane h3{margin:0 0 6px','#companion .livButtons{','')
cut('.livPane .livButtons>button{flex:auto}','#companion.quiet *{','''/* The chat: the conversation takes all the room that the message box leaves. */
#livTalk{flex:1;min-height:0;display:flex}
#livTalk .aiTutor{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;border:0;border-radius:0;padding:14px 16px;background:transparent;margin:0}
#livTalk :is(.tutorThread,.livHello){flex:1 1 0;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
#livTalk .tutorThread:empty,#livTalk .aiTutor:has(.tutorThread:not(:empty)) .livHello{display:none}
#livTalk .aiTutor small{font-size:13px;line-height:1.45;margin:0}
#livTalk .aiTutor [role=status]{font-size:14px;color:var(--mint);margin:0}
#livTalk .aiTutor .tutorThread p{margin:3px 0;white-space:pre-line}
.askWrap #livTalk .aiTutor .chatCompose,#livTalk .chatCompose{flex:none}
#livTalk.askWrap .aiTutor .chatCompose textarea[data-query]{min-height:72px;max-height:min(220px,34dvh)}
#livTalk .chatStarters{margin:0;gap:8px}
.livHello{display:flex;flex-direction:column;gap:14px}
#companion .livHello :is(p,h2){margin:0}
.livHello h2{font-size:19px;line-height:1.3}
.livNow{background:var(--fog);border-radius:14px;padding:11px 14px}
.livNow small,.livNow span{display:block}
.livNow span{font-weight:600;overflow-wrap:anywhere}
.livHello .livPrivacy{margin-top:auto!important}
.livFoot{display:flex;flex-wrap:wrap;align-items:center;gap:2px 10px;flex:none}
#livTalk .livFoot>button{min-height:44px}
#livTalk .livFoot [data-context]{margin:0 auto 0 0}
#livTalk .livFoot [data-context] summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--sub);padding:0 4px}
#livTalk .livFoot [data-context][open]{flex-basis:100%;max-height:34dvh;overflow-y:auto}
#livTalk .livFoot [data-context] textarea{width:100%}
#livPresence{min-height:1.5em}
''')
sub(''' #livDrawer{width:calc(100vw - 20px);max-height:calc(100dvh - 24px - env(safe-area-inset-bottom))}
 #companion:has(#livDrawer:not([hidden])){bottom:max(8px,env(safe-area-inset-bottom))}''',''' /* On a phone the chat takes the screen, and the page behind it stays still. */
 #livDrawer{width:100vw;height:calc(100dvh - 8px);border-radius:20px 20px 0 0;border-width:1px 0 0}
 #companion:has(#livDrawer:not([hidden])){right:0;bottom:0}
 html:has(#livDrawer:not([hidden])){overflow:hidden}
 #livTalk .aiTutor{padding:12px 14px max(10px,env(safe-area-inset-bottom))}''')
sub(''' #companion .livPane{padding:12px}
 #companion .livTabs{padding-top:0}
''','')
sub('''.livPane .livHint summary{cursor:pointer;font-weight:650}
''','''.livTip{margin-top:14px}.livTip p{margin:6px 0}
/* The choices in a round of three. */
.roundChoice{display:block;width:100%;min-height:50px;margin:9px 0;padding:13px 16px;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--fg);font-size:17px}
.roundChoice:enabled:hover{border-color:var(--accent);background:var(--soft)}
.roundChoice[data-match=yes]{color:var(--mint);background:var(--fog);border-color:var(--mint)}
.roundChoice[data-match=no]{color:var(--accent);background:var(--soft)}
.roundChoice:disabled{opacity:1}
''')
cut('#companion.compactLiv .livTabs{padding-top:0}','.livStill .livSprite','''#companion.compactLiv #livTalk .aiTutor{padding:8px 11px;gap:6px}
#companion.compactLiv #livTalk.askWrap .aiTutor .chatCompose textarea[data-query]{min-height:44px;max-height:78px}
#companion.compactLiv .livFoot [data-context]{display:none}
''')
sub('#livVerdict{scroll-margin:14px}\n','')
# --- questions of a round
sub('''  const links='<div class="row wrap gap">'+link(paperUrl(archive[n][3])+'#page='+page,'Official question '+num+' ↗')+' · '+link(paperUrl(archive[n][5]),'Answer key ↗')+'</div><small>Original wording and options differ. The key applies to the PDF.</small>'
  items.push({group,code,topic:civicTopics[g],prompt,options,key:options[0],choices:mixWords(options),why,links,source:archive[n][1]+' · Q'+num,repeat,rank:repeat?last:last<0?301:603-last})
 })
 return items.sort((a,b)=>a.rank-b.rank).slice(0,3)
}''','''  items.push({...livQuestion(code,repeat),rank:repeat?last:last<0?301:603-last})
 })
 return items.sort((a,b)=>a.rank-b.rank).slice(0,3)
}
// One question of a round, from the code that the practice history keeps.
function livQuestion(code,repeat=false){
 const [kind,n]=code.split(':')
 if(kind==='coach'&&livPractice[n]){
  const [g,prompt,key,a,b,why]=livPractice[n]
  return {code,topic:formTopics[g],prompt,key,choices:mixWords([key,a,b]),why,repeat}
 }
 if(kind!=='civic'||!livCivicRows[n])return
 const [group,at,num,page,prompt,options,why]=livCivicRows[n]
 const links='<div class="row wrap gap">'+link(paperUrl(archive[at][3])+'#page='+page,'Official question '+num+' ↗')+' · '+link(paperUrl(archive[at][5]),'Answer key ↗')+'</div><small>Original wording and options differ. The key applies to the PDF.</small>'
 return {group,code,topic:civicTopics[group],prompt,options,key:options[0],choices:mixWords(options),why,links,source:archive[at][1]+' · Q'+num,repeat}
}
// The questions of a round whose latest answer was wrong, the newest first.
function livMissed(){
 const from=dateKey(-29),seen=new Set(),missed=[]
 if(!db.livOff)for(const [day,code,ok] of (db.liv?.log||[]).slice().reverse()){
  if(day<from||seen.has(code)||!/^(coach|civic):/.test(code))continue
  seen.add(code)
  if(!ok&&livQuestion(code))missed.push(code)
 }
 return missed
}''')
sub(''' livCivicRows.forEach(([g,n,num,page,prompt,options,why],i)=>{''',''' livCivicRows.forEach(([g,n,num],i)=>{''')
sub('''  const [g,prompt,key,a,b,why]=livPractice[i]
  slots.push({code:'coach:'+i,topic:formTopics[g],prompt,key,choices:mixWords([key,a,b]),why,repeat:plan.open.includes('coach:'+i)})''','''  slots.push(livQuestion('coach:'+i,plan.open.includes('coach:'+i)))''')
sub("Try three short questions with me here, or ask me about a Danish sentence.","Try three short questions, or ask me about a Danish sentence.")
# --- citizenship page
sub('<div class=eyebrow>Liv · Original practice</div><h1>Citizenship &amp; residence</h1>','<div class=eyebrow>Original practice</div><h1>Citizenship &amp; residence</h1>')
sub(''' ${db.livHidden?btn('Enable Liv in settings','mode()'):''}</div>''',''' </div>''')
sub('''${db.livHidden?'':btn('Practise 3 with Liv','companion.civic('+g+')','primary')}''','''${btn('Practise 3 questions','livRound(\\''+roundNames[g]+'\\')','primary')}''')
sub("btn('Citizenship &amp; residence with Liv','livCivics()')","btn('Citizenship &amp; residence, 3 questions at a time','livCivics()')")
sub("${[10,9].map(trail).join('')}</div>","${[10,9].map(trail).join('')}${btn('Past questions, 3 at a time','livCivics()','soft gap')}</div>")
# --- the round itself
sub('''let companion=null
function mountLiv(){''','''// Three short questions on a page of their own: #round, #round/missed for the ones to try again, and #round/values,
// #round/history and #round/residence for the official tests. A round under way waits until the learner comes back.
const roundNames=['values','history','residence']
let rounds={}
function livRound(kind=''){
 const g=roundNames.indexOf(kind)
 if(g<0&&kind!=='missed')kind=''
 if(kind==='missed'&&!livMissed().length)kind=''
 address('round'+(kind&&'/'+kind))
 if(rounds.owner!==epoch)rounds={owner:epoch}
 const begin=items=>{rounds[kind]={items,step:0,right:0,wrong:[],done:false};draw()}
 const fresh=()=>begin(g>=0?livCivicQueue(g):kind==='missed'?livMissed().slice(0,6).map(code=>livQuestion(code,true)):livDrillQueue(livPlan()))
 const page=body=>coursePage('<div class="chartCoach formCoach"><div class="row wrap between">'+(g>=0?btn('← Citizenship &amp; residence','livCivics()','soft compact'):btn('← Review',"route('review')",'soft compact'))+'</div><section class="panel body">'+body+'</section></div>',g>=0?'practice':'review')
 const ask=(label,q)=>{
  const b=$('#askLiv')
  if(b)b.onclick=()=>companion.ask(q.prompt+' · Correct: '+q.key+' · '+q.why,'Explain the correct answer and the Danish wording, with one more example.')
  return db.livHidden?'':btn(label,'','soft','id=askLiv')
 }
 function draw(){
  const s=rounds[kind],q=s.items[s.step],n=s.items.length
  if(!q){
   s.done=true
   page(`<div class=eyebrow>Round complete</div><h1>${s.right===n?'Flot klaret! ':''}${s.right} / ${n} correct</h1>
   <p>${s.wrong.length?'The ones you missed are kept in Review.':'You got every question right. Ready for another round?'}</p>
   ${s.wrong.map(v=>'<p class=reading lang=da>'+esc(v.links?v.prompt+' · '+v.key:v.prompt.replace('___',v.key))+'</p>').join('')}
   <div class="row wrap gap">${s.wrong.length?btn('Retry missed · '+s.wrong.length,'','primary','id=roundAgain'):''}${btn('New round','',s.wrong.length?'soft':'primary','id=roundNew')}${s.wrong.length?ask('Ask Liv about this',s.wrong[0]):''}</div>`)
   if(s.wrong.length){$('#roundAgain').onclick=()=>begin(s.wrong.map(v=>({...v,repeat:true,choices:mixWords(v.choices)})));ask('',s.wrong[0])}
   $('#roundNew').onclick=()=>{if(kind==='missed'&&!livMissed().length)return livRound();fresh()}
   return
  }
  page(`<div class=eyebrow>${q.source?'Original practice · '+q.source:'Original practice'} · ${s.step+1} / ${n}</div>${meter(s.step,n)}
  <p class=gap>${esc(q.topic)}${q.repeat?' · Try again':''}</p><h1 lang=da data-liv-topic="${esc(q.prompt)}">${esc(q.prompt)}</h1>
  <div id=roundChoices lang=da>${q.choices.map(choice=>'<button class=roundChoice>'+esc(choice)+'</button>').join('')}</div>
  <div id=roundResult role=status></div><div class="row wrap gap" id=roundNext>${btn('Skip','','soft','id=roundSkip')}</div>`)
  $('#roundSkip').onclick=()=>answer(-1)
  $('#roundChoices').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>answer(j))
 }
 function answer(at){
  const s=rounds[kind],q=s.items[s.step],pick=q.choices[at],ok=pick===q.key
  if(ok)s.right++;else s.wrong.push(q)
  if(at>=0){
   livMark(q.code,ok,q.options?q.options.indexOf(pick):q.code.startsWith('form:')&&!ok?0:-1,true)
   if(!db.livOff)save()
   syncReviewTab()
  }
  companion?.mood(ok?'win':'think')
  $('#roundChoices').querySelectorAll('button').forEach((b,j)=>{
   b.disabled=true
   if(q.choices[j]===q.key){b.dataset.match='yes';b.textContent='✓ '+b.textContent}
   else if(j===at){b.dataset.match='no';b.textContent='× '+b.textContent}
  })
  s.step++
  $('#roundResult').innerHTML='<div class=reading><strong>'+(ok?'Rigtigt!':at<0?'Here is the answer':'Not quite')+'</strong><p>'+esc(q.why)+'</p>'+(q.links||'')+'</div>'
  $('#roundNext').innerHTML=btn(s.step===s.items.length?'See results':'Next question','','primary','id=roundGo')+ask('Ask Liv about this',q)
  ask('',q)
  $('#roundGo').onclick=draw;$('#roundGo').focus({preventScroll:true})
  $('#roundGo').scrollIntoView({block:'nearest'})
 }
 if(rounds[kind]&&!rounds[kind].done)draw();else fresh()
}
let companion=null
function mountLiv(){''')
# --- the companion
sub(" let idleTimer,idleOffered=false,minimized=''\n let owner=-1,pane='',lesson=null,host=null,"," let idleTimer,idleOffered=false,who=null,kept=''\n let owner=-1,pane='',host=null,hello=null,")
sub("missRun=0,manual=false,lastPage","missRun=0,lastPage")
cut("  if(invite)return perform(invite.action)\n","\n }\n function mood(value){","  open()")
sub("  owner=epoch;lesson=host=returnFocus=null;minimized='';pane=chatTopic='';manual=unread=false;correctRun=missRun=lastNudge=0","  // A question typed before signing in is still there afterwards.\n  kept=!who&&user?host?.querySelector('[data-query]')?.value||'':''\n  owner=epoch;who=user?.id;host=hello=returnFocus=null;pane=chatTopic='';unread=false;correctRun=missRun=lastNudge=0")
cut('''  <section id="livDrawer" hidden role="region"''','''  </section>`\n  find('#livLaunch').onclick=launch''','''  <section id="livDrawer" hidden role="region" aria-label="Chat with Liv">
   <div class="livTop">${livSprite}<div><strong id="livName" tabindex="-1">Liv</strong><small id="livPresence">Ask me about Danish</small></div>
   <button class="livIcon" aria-label="Minimize Liv" title="Minimize (Esc)" data-liv="close">−</button></div>
   <div id="livTalk" class="askWrap"></div>
''')
sub("  minimized=pane;dismiss();pane=''\n","  dismiss();pane=''\n  // Without this the hidden button would keep the focus, and the next page's heading would not get it.\n  if(!restore&&root.contains(document.activeElement))document.activeElement.blur()\n")
sub("   invite={title,action};lastNudge=Date.now();sign()","   invite={title,message,action,label};lastNudge=Date.now();sign()")
sub("nudge(plan.title,plan.message,plan.first?'home':'play',plan.first?'Show my plan':'Try 3 questions',20000)","nudge(plan.title,plan.message,plan.first?'review':'round',plan.first?'Open Review':'Try 3 questions',20000)")
sub("lastPage=main.firstElementChild;dismiss();chatTopic='';minimized=''","lastPage=main.firstElementChild;dismiss();chatTopic=''")
sub("   if(!lock&&!idleOffered&&main.querySelector(","   // The hint comes from the chat, so it is offered to those who can use the chat.\n   if(user&&!lock&&!idleOffered&&main.querySelector(")
sub("   if(pane==='home')today()\n   if(pane==='chat')host?.refreshSource()","   if(pane)greeting()")
cut(" function today(){"," function context(){",''' function open(){
  if(blocked()||dialog.open||owner!==epoch)return
  if(!pane)returnFocus=document.activeElement
  if(vocabHover)vocabClose()
  const note=invite
  dismiss();pane='chat'
  find('#livLaunch').hidden=true;find('#livLaunch').setAttribute('aria-expanded','true')
  find('#livDrawer').hidden=false
  chat(note);fit()
  // On a phone the keyboard waits until the message box is pressed.
  const field=host.querySelector('[data-query]')
  ;(narrow()?find('#livName'):field).focus({preventScroll:true})
 }
''')
cut(" function context(){","  const head=",''' const task=()=>chatTopic||main.querySelector('[data-liv-topic]')?.dataset.livTopic||main.querySelector('.question,#formSentence,.labLayout h2')?.textContent||''
 function context(){
  const topic=task()
''')
cut(" function chat(){"," function prep(message){",''' function chat(note){
  unread=false;find('#livLaunch').classList.remove('hasNews');sign()
  if(!host){
   host=find('#livTalk')
   tutorPanel(host,context,'Liv · Study coach')
   const part=s=>host.querySelector(s),box=document.createElement('div'),foot=document.createElement('div')
   const field=part('[data-query]'),starters=part('.chatStarters'),about=part('[data-context]')
   box.className='aiTutor';foot.className='livFoot'
   hello=document.createElement('div');hello.className='livHello'
   about.querySelector('summary').textContent='What Liv sees'
   about.append(part('[data-limit]'))
   part('[data-copy]').textContent='Copy question'
   foot.append(about,part('[data-clear]'),part('[data-copy]'))
   part('[data-hint]').textContent='Sum up my week'
   part('[data-example]').textContent='Hint for this question'
   part('[data-example]').onclick=()=>prep('Give me one hint about the current task without revealing the answer.')
   for(const [name,label,text] of [['mistake','Explain a mistake I made','Pick one exercise that I missed in the attached practice record. Explain the mistake and the rule behind it.'],['plan','Plan ten minutes for me','Based on this week’s results, suggest a ten-minute plan for today. Say which topic to start with and why.']]){
    const b=document.createElement('button')
    b.type='button';b.dataset.starter=name;b.textContent=label;b.onclick=()=>prep(text);starters.append(b)
   }
   hello.starters=starters
   box.append(part('[role=log]'),hello,part('[role=status]'),part('.chatCompose'),foot)
   host.replaceChildren(box)
   if(kept){field.value=kept;kept=''}
   const session=owner
   host.onTutorState=state=>{
    if(owner!==session)return
    find('#livPresence').textContent=state==='thinking'?'Thinking…':'Ask me about Danish'
    mood(state==='thinking'?'thinking':'hello')
    if(state==='failed')greeting(null,true)
    if(state==='reply'&&!pane){
     unread=true;find('#livLaunch').classList.add('hasNews')
     nudge('Your reply is ready','We can pick up where we left off.','chat','Read reply')
    }
   }
  }
  greeting(note);host.resizeMessage()
 }
 // What the chat shows before the first message: what Liv can do here, what is on the screen, and for someone who can't
 // send yet, the way in and what to do without it.
 function greeting(note,failed=false){
  host.refreshSource()
  const topic=task(),week=livStats(7),go=(act,label,style='soft')=>'<button class="action '+style+'" data-liv="'+act+'">'+label+'</button>'
  const alone=go('round','Try 3 questions')+go('review','Open Review')
  hello.innerHTML=(note&&note.action!=='chat'?'<h2>'+esc(note.title)+'</h2><p>'+esc(note.message)+'</p><div class=livButtons>'+go(note.action,esc(note.label),'primary')+'</div>':
   '<h2>Hej!</h2><p>'+(user?'Ask me about a word, a rule or an answer.':'I can answer here once you are signed in. Accounts are by invitation.')+'</p>')+
   (topic?'<p class=livNow><small>On your screen now</small><span lang=da>'+esc(topic.length>150?topic.slice(0,149)+'…':topic)+'</span></p>':'')+
   (!user?'<div class=livButtons>'+go('signin','Sign in','primary')+(note?'':alone)+'</div><p>No account? Write your question below and press Copy question. It takes the exercise along, ready to paste into any AI chat you use.</p>':
   failed?'<p>You can practise without the chat in the meantime.</p><div class=livButtons>'+alone+'</div>':'')+
   '<small class=livPrivacy>'+(user?'Each message uses your allowance and goes to Mindgarden and its AI provider, with this exercise, a summary of your week and up to four earlier exchanges. ':'')+'AI can make mistakes.</small>'
  hello.querySelector('.livPrivacy').before(hello.starters)
  const show=(name,on)=>hello.starters.querySelector(name).hidden=!on
  show('[data-example]',topic);show('[data-hint]',week.total);show('[data-starter=mistake]',week.miss);show('[data-starter=plan]',true)
  hello.starters.classList.toggle('guest',!user)
  hello.scrollTop=0
 }
''')
cut("  if(pane==='home')today()\n  if(pane==='chat')host.refreshSource()\n","  if(pane||db.livQuiet)return","  if(pane)host.refreshSource()\n")
sub("canDrill?'Try a short round with me on '+q.topic+'. I’ll explain each step.':'Two tricky answers. Want to look at '+q.topic+' together?',canDrill?'play':'home',canDrill?'Try together':'My plan')","canDrill?'Three short questions on '+q.topic+' can help. Each answer comes with the rule.':'Two tricky answers. Review keeps them for you, so you can try '+q.topic+' again.',canDrill?'round':'review',canDrill?'Try 3 questions':'Open Review')")
sub("'Three right in a row. Want to see how today is going?','home','See today')","'Three right in a row. Want to see how today is going?','stats','See today')")
sub("Let’s pick your next step.','home','My recap')","Want to see them by topic?','stats','My recap')")
sub("  if(b.hasAttribute('data-option'))return answer(+b.dataset.option)\n","")
cut("  if(act==='prefs')return mode()\n"," }\n root.addEventListener('keydown'",'''  if(act==='signin')return account()
  if(act==='chat')return open()
  if(act==='hint'){open();return prep('Give me one small hint about the current exercise. Do not reveal the answer.')}
  close(false)
  if(act==='round')livRound()
  if(act==='review')route('review')
  if(act==='stats')livOpen()
''')
sub("  if(pane==='chat'&&host)host.resizeMessage()","  if(pane&&host)host.resizeMessage()")
sub("  find('#livDrawer').style.maxHeight='min('+Math.max(145,v.height-30)+'px, calc(100dvh - 26px - env(safe-area-inset-bottom)))'","  // A phone's keyboard takes its room from the chat, never from the message box.\n  find('#livDrawer').style.maxHeight=Math.max(145,v.height-(narrow()?8:30))+'px'")
cut(" function civic(group){"," return {greet,",''' // Opens the chat about one thing, with a question ready to send.
 function ask(topic,message){
  chatTopic=topic;open()
  if(pane)prep(message)
 }
''')
sub("return {greet,update,respond,recap,mood,open,close,civic,sign}","return {greet,update,respond,recap,mood,open,close,ask,sign}")
sub("'Liv · '+(i+1),'companion.open(\\'play\\')'","'Short question · '+(i+1),'livRound(\\'missed\\')'")
sub("result(civicTopics[g],'Liv · '+archive[n][1]+' · '+num","result(civicTopics[g],archive[n][1]+' · '+num")
# --- the chat panel
sub("Suggest one short exercise and wait for my answer.'","Then say what to practise next.'")
sub("}catch(e){out.textContent=e.name==='Error'?e.message:'Connection interrupted. Your question is still here.'}\n  finally{","}catch(e){out.textContent=(e.name==='Error'?e.message:'Connection interrupted.')+' Your question is still here.'}\n  finally{")
sub("host.onTutorState?.(delivered?'reply':'idle')","host.onTutorState?.(delivered?'reply':'failed')")
sub("503:'Mindgarden AI is currently unavailable.'","503:'The AI service is not available right now.'")
sub('''aria-label="Message AI tutor" placeholder="Message AI tutor…"></textarea>''','''aria-label="Message ${isLiv?'Liv':'AI tutor'}" placeholder="${first}"></textarea>''')
sub(" const isLiv=title==='Liv · Study coach'\n"," const isLiv=title==='Liv · Study coach',first=isLiv?'Ask Liv anything about Danish…':'Message AI tutor…'\n")
sub("ask.value='';ask.placeholder='Message AI tutor…'","ask.value='';ask.placeholder=first")
# --- Review
sub("  talk:Object.keys(db.convo?.retry||{}).length\n }","  talk:Object.keys(db.convo?.retry||{}).length,\n  short:livMissed().length,\n  words:wordsDue().filter(v=>!v.added||dateKey(0,new Date(v.added))<dateKey()).length\n }")
sub("  ['talk','Conversation quests','Try your replies again without hints','talkRetry()']\n","  ['talk','Conversation quests','Try your replies again without hints','talkRetry()'],\n  ['short','Short questions','The ones you missed in a round of three',\"livRound('missed')\"]\n")
sub("function writtenReview(){",'''// Words wait in Review from the moment they are due. One saved today doesn't light the mark on the Review tab yet.
function wordsDue(){return vocabEntries().filter(vocabDue)}
function wordReview(){
 const n=wordsDue().length
 return n?'<section class="panel body reviewChoices"><h2>Words to review · '+n+'</h2><button class=item onclick="vocabTrain(true)"><span><strong>Flashcards</strong><small>From your saved words</small></span><b class=link>Start →</b></button></section>':''
}
// One clear first step, and the rule behind one mistake.
function firstReview(){
 const plan=livPlan()
 if(db.livOff||!plan.first)return ''
 const code=plan.open.find(c=>livItem(c).topic===plan.first.topic),[kind,a,b]=code.split(':')
 const action=kind==='form'?'formRound('+Math.floor(a/6)+',false,'+a+')':kind==='coach'||kind==='civic'?"livRound('missed')":livItem(code).action
 const issue=plan.open.find(c=>/^(form|coach):/.test(c)),n=+issue?.split(':')[1],tip=issue&&(issue.startsWith('form:')?formRows[n]?.[2]:livPractice[n]?.[5])
 return `<section class="panel body focusBox"><div class=eyebrow>Start here</div><h2>${esc(plan.first.topic)}</h2><p>${plan.open.length===1?'One recent answer was':plan.open.length+' recent answers were'} wrong the last time you tried.</p>
 <div class="row wrap">${btn('Try again',esc(action),'primary')}${btn('3 short questions','livRound()')}</div>
 ${tip?'<details class=livTip><summary>The rule behind one mistake · '+esc(livItem(issue).topic)+'</summary><p lang=da>'+esc(livItem(issue).prompt.replace('___',livItem(issue).key))+'</p><p>'+esc(tip)+'</p></details>':''}</section>`
}
function shortPractice(){
 return '<section class="panel body"><h2>Short practice</h2><p>Three questions at a time, with the rule after each answer.</p>'+btn('Try 3 questions','livRound()')+'</section>'
}
function writtenReview(){''')
sub("const ready=playReview()+writtenReview()+courseReview(),exam=examMistakes()\nhtml=`<h1>Review</h1>${ready}${ready&&!Object.keys(db.errors).length?'':exam}${reviewAttempts()}`","const first=firstReview(),ready=first+playReview()+wordReview()+writtenReview()+courseReview(),exam=examMistakes()\nhtml=`<h1>Review</h1>${ready}${ready&&!Object.keys(db.errors).length?'':exam}${first?'':shortPractice()}${reviewAttempts()}`")
# --- history
sub("<strong>Liv · Study coach</strong><small>'+(total?right+' correct · '+miss+' missed today':'See your day, review mistakes or chat')","<strong>Practice history</strong><small>'+(total?right+' correct · '+miss+' missed today':'Every answer you check, by topic and by day')")
sub("${btn('← Map','home()','soft compact')}${btn('Settings','mode()','soft compact')}</div>\n <div class=\"row gap\">${livFace}<div><div class=eyebrow>Viking guide · Danish</div><h1>Liv</h1></div></div>","${btn('← Progress',\"route('progress')\",'soft compact')}${btn('Settings','mode()','soft compact')}</div>\n <div class=\"row gap\">${livFace}<div><div class=eyebrow>Progress</div><h1>Practice history</h1></div></div>")
sub("Start with six sentences. I’ll show your strengths and mistakes as you practise.","Nothing checked yet. Your answers appear here as you practise.")
sub("${btn(retry?'Practise · '+esc(retry.topic):'Grammar sentences',retry?.action||'formHub()','primary')}","<div class=\"row wrap\">${btn(retry?'Practise · '+esc(retry.topic):'Grammar sentences',esc(retry?.action||'formHub()'),'primary')}${btn('3 short questions','livRound()')}</div>")
sub("<h2>Chat with Liv</h2><p>Ask for a recap or a short practice plan.","<h2>Ask about these results</h2><p>Ask for a recap or a short practice plan.")
sub("id=livMiss')}${btn('Correct','','soft compact','id=livRight')}</div><div id=livRows></div></section></div>`)","id=livMiss')}${btn('Correct','','soft compact','id=livRight')}</div><div id=livRows></div></section></div>`,'progress')")
# --- addresses
sub("coach:()=>livOpen(),civics:livCivics,","coach:()=>livOpen(),round:()=>livRound(number),civics:livCivics,")
# --- a lesson's own page tells Liv which lesson it is
sub("coursePage(lessonHead(i)+`<section class=\"panel body\"><h2>${l[1]}</h2><p>${l[2]}</p>${examples(l)}","coursePage(lessonHead(i)+`<section class=\"panel body\"><h2 data-liv-topic=\"${esc('Lesson '+(i+1)+' · '+l[0]+' · '+l[1])}\">${l[1]}</h2><p>${l[2]}</p>${examples(l)}")
open(P,'w').write(s)
