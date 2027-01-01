P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]);s=s.replace(a,b)
r(""" if(routed)return
 if(location.hash&&!dialog.open&&!playing)openStudyLink()
 routed=true
}""",""" if(routed)return
 routed=true
 if(location.hash&&!dialog.open&&!playing)openStudyLink()
}""")
r("||view!=='map'||sessionStorage.getItem('livGuestHello')))return","||view!=='map'||id!=null||main.querySelector('.startCard')||sessionStorage.getItem('livGuestHello')))return")
r("if(signed&&(!user||view!=='map'))return","if(signed&&(!user||view!=='map'||id!=null||main.querySelector('.startCard')))return")
# ---------- the map ----------
r("selected=nextTrail()\nlet done=oneDay()?.done.length||0,won=trails.filter(i=>db.wins[i]).length,missed=reviewSummary().total\n","selected=nextTrail()\nlet done=oneDay()?.done.length||0,won=trails.filter(i=>db.wins[i]).length,missed=reviewSummary().total,due=playDue().length\n")
r("""<div class="row between wrap intro"><div><div class=eyebrow>Danish citizenship</div><h1>Quest map</h1></div>${btn(icon('book')+' Written course · '+Object.keys(study().done).length+'/72','courses()','primary')}<div class="row statline"><span>${icon('cup',18)} ${won} / 7 badges</span><span>${icon('check',19)} ${Object.keys(db.mastered).length} / 131 solved</span></div></div>
<div id=livWelcome hidden></div>${playTiles()}${guideShortcuts()}<div class="islands">""","""<div class="row between wrap intro"><div><div class=eyebrow>Danish &amp; citizenship</div><h1>Quest map</h1></div><div class="row statline"><span>${icon('cup',18)} ${won} / 7 badges</span></div></div>
${nextStep()}<div id=livWelcome hidden></div>${guideShortcuts()}<div class="islands">""")
r("""<button class=tool onclick="route('review')"><span class=toolicon>${icon('repeat')}</span><span>Mistakes<small>${missed?missed+' to retry':'All caught up'}</small></span>${missed?'<b class=tag>'+missed+'</b>':''}</button>""","""<button class=tool onclick="route('review')"><span class=toolicon>${icon('repeat')}</span><span>Review<small>${[missed&&missed+' to retry',due&&due+(due===1?' game':' games')+' to replay'].filter(Boolean).join(' · ')||'All caught up'}</small></span>${missed+due?'<b class=tag>'+(missed+due)+'</b>':''}</button>""")
r("""</section></div></div>
${focusIntro()}<div class="row between wrap below"><h2>All quests</h2>""","""</section></div></div>
${playTiles()}${focusIntro()}<div class="row between wrap below"><h2>All quests</h2>""")
r("""<div><div class=eyebrow>Harbour &nbsp; / &nbsp; Play</div><h2>Lillevig</h2><small>${playCount('lit')} / 8 lanterns · Four short stories with sound</small></div><div class="row wrap">${btn('Visit harbour','playOpen()','primary')}</div>`""","""<div><div class=eyebrow>Play</div><h2>Lillevig harbour</h2><small>${playCount('lit')} / 8 lanterns · Four short stories with sound</small></div><div class="row wrap">${btn('Play','playOpen()','primary')}</div>`""")
r("""aria-label="Lillevig, stories in the harbour" style""","""aria-label="Lillevig harbour, short stories with sound" style""")
r("""function selectStop(n){
if(n==='play'){""","""// The first thing on the map. A newcomer says what they came for, and everyone else carries on where they stopped.
function nextStep(){
const c=study(),days=Object.keys(db.activity).sort()
if(!days.length&&!xp()&&!db.history.length&&!Object.keys(db.runs).length&&!Object.keys(c.steps).length){
const ways=[['Learn from the start','Lesson 1 · Say hello','book','learn(0)'],['Find my level','16 short questions','chart','placement()'],['Prepare for a test','Citizenship, residence, Danish','cup',"route('exams')"],['Play a short story','With sound · Beginner','lantern','playOpen()']]
return `<section class="panel startCard"><div class=row>${livSprite}<div><h2>Hej! What brings you here?</h2><p>I’m Liv. Pick one, and change your mind whenever you like.</p></div></div><div class=startWays>${ways.map(([name,note,glyph,go])=>`<button onclick="${go}"><span class=toolicon>${icon(glyph)}</span><span><strong>${name}</strong><small>${note}</small></span></button>`).join('')}</div></section>`
}
// The latest exercise says what the learner was doing.
const last=db.activity[days.at(-1)]?.at(-1)||'',due=reviewSummary().total+playDue().length
let card
if(last.startsWith('dialogue:')){const i=convoState().last;card=['Conversation · '+dialogues[i][1],dialogues[i][0],[0,1,2,3].filter(j=>convoState().solved[i+'-'+j]).length+' of 4 replies solved','Continue','talkPlay('+i+')']}
else if(/^play:(?![lt]\\d)/.test(last))card=['Play','Lillevig harbour',playCount('lit')+' of 8 lanterns lit','Continue','playOpen()']
else if(/^(\\d+:|writing)/.test(last)&&db.last<7){const n=db.last,[,from,to]=quests[n],answered=Object.keys(db.runs[n]?.locked||{}).length;card=['Quest '+(trails.indexOf(n)+1)+' · '+(n<3?'Citizenship':'PD3'),names[n],n<5?answered+' of '+(to-from)+' answered':n===5?'Email and essay':'Written notes','Continue','play('+n+')']}
else{
const i=!c.done[c.last]?c.last:lessons.findIndex((_,j)=>j>c.last&&!c.done[j])
card=i<0?['Course','All 72 lessons done','Play the games, or revisit a chapter','Open course','courses()']:['Lesson '+(i+1)+' · '+stages[Math.floor(i/18)],lessons[i][0],c.steps[i]?c.steps[i]+' of 12 activities done':lessons[i][1],c.steps[i]?'Continue lesson':'Start lesson','learn('+i+')']
}
const [over,title,note,label,go]=card
return `<section class="panel nextCard"><div><div class=eyebrow>${over}</div><h2>${title}</h2><small>${note}</small></div><div class="row wrap">${btn(label+' →',go,'primary')}${due?btn('Review · '+due,"route('review')"):''}</div></section>`
}
function selectStop(n){
if(n==='play'){""")
# ---------- review ----------
r(""" const n=reviewSummary().total
 tab.setAttribute('aria-label',n?'Review · '+n+' to retry':'Review')""",""" const n=reviewSummary().total+playDue().length
 tab.setAttribute('aria-label',n?'Review · '+n+' ready':'Review')""")
a=s.index("function playReview(){");b=s.index("function playReset(){")
s=s[:a]+"""// Games whose review day has come, the oldest first.
function playDue(){
 const ready=part=>Object.entries(db.lillevig?.[part]||{}).filter(([,x])=>x?.due<=dateKey()).sort((x,y)=>x[1].due.localeCompare(y[1].due))
 return [...ready('signals').filter(([id])=>lessons[+id.slice(1)-1]).map(([id])=>[id,lessons[+id.slice(1)-1][0],'Lesson '+(+id.slice(1))+' · '+lessons[+id.slice(1)-1][1]]),...ready('lit').filter(([id])=>lanternHomes[id]).map(([id])=>['encore/'+id,'Lantern from the '+lanternHomes[id].toLowerCase(),'Use the phrase in a new situation'])]
}
function playReview(){
 const list=playDue()
 if(!list.length)return ''
 return '<section class="panel body reviewChoices"><h2>Games to replay · '+list.length+'</h2>'+list.slice(0,5).map(([id,name,note])=>'<button class=item onclick="playOpen(\\''+id+'\\')"><span><strong>'+name+'</strong><small>'+note+'</small></span><b class=link>Play →</b></button>').join('')+(list.length>5?'<p class=small>The next ones appear as you finish these.</p>':'')+'</section>'
}
"""+s[b:]
r("if(v==='review')html=`<h1>Review mistakes</h1>${writtenReview()}${courseReview()}${reviewAttempts()}${examMistakes()}${playReview()}`","""if(v==='review'){
// What is ready comes first. "Nothing to review" shows only when it is true of everything.
const ready=playReview()+writtenReview()+courseReview(),exam=examMistakes()
html=`<h1>Review</h1>${ready}${ready&&!Object.keys(db.errors).length?'':exam}${reviewAttempts()}`
}""")
r("rows||'<p>No exam mistakes to review. Missed questions appear here until you answer them correctly.</p>'","rows||'<p>Nothing to review. Missed questions appear here until you answer them correctly.</p>'")
# ---------- progress ----------
r("progress:'5 XP per new correct answer, plus quest bonuses.'","progress:'Lessons, tests, games and correct answers all earn points (XP).'")
r("const rows=[['Harbour lanterns','lit',8],['Lesson games','signals',72],['Chapter finales','bottles',24]]\n return `<div class=\"panel body\"><h2>Lillevig</h2><p>Stories and lesson games with sound.</p>${rows.map(([name,part,total])=>`<div class=\"row between sectionScore\"><span>${name}</span><b>${playCount(part)} / ${total}</b></div>${meter(playCount(part),total)}`).join('')}${btn('Visit harbour','playOpen()','soft gap')}</div>`",
"const rows=[['Harbour lanterns',playCount('lit'),8],['Lesson games',playCount('signals'),72],['Chapter finales',playCount('bottles'),24],['Conversation replies',Object.keys(convoState().solved).length,32]]\n return `<div class=\"panel body\"><h2>Play</h2>${rows.map(([name,n,total])=>`<div class=\"row between sectionScore\"><span>${name}</span><b>${n} / ${total}</b></div>${meter(n,total)}`).join('')}${btn('Open Play','playOpen()','soft gap')}</div>`")
# ---------- the course ----------
r("""coursePage(`<div class="row between wrap"><div><div class=eyebrow>${n} / 72 lessons · ${playCount('signals')} / 72 lesson games</div><h1>Learning path</h1></div><div class="row wrap">${btn(icon('book')+' Grammar & words','referenceOpen()')}${btn('Words in context · '+formRows.length+' sentences','formHub()')}</div></div>
${playTiles()}${guideShortcuts()}<p>Original practice with approximate levels. Choose any starting point, and press ${icon('sound',16)} to play a lesson as a short game with sound. For adapted past papers, open Exams.</p><button class="link" style="margin-bottom:18px" onclick="placement()">Find your starting point · 16 questions →</button>
<div class=levels>${stages.map((s,j)=>btn(s,'courses('+j+')',j===stage?'primary':'soft')).join('')}</div>""","""address('course'+(stage===Math.floor(c.last/18)?'':'/'+(stage+1)))
coursePage(`<div class=eyebrow>${n} / 72 lessons</div><h1>Learning path</h1>
<div class=levels>${stages.map((s,j)=>btn(s,'courses('+j+')',j===stage?'primary':'soft','aria-pressed='+(j===stage)+(j===stage&&picked?' data-here':''))).join('')}</div>""")
r("function courses(stage=Math.floor(study().last/18)){\nlet c=study()","function courses(stage,picked=stage!=null){\nstage??=Math.floor(study().last/18)\nlet c=study()")
r("""${meter(lessons.slice(start,start+18).filter((_,j)=>c.done[start+j]).length,18)}</div>
<div class=units>""","""${meter(lessons.slice(start,start+18).filter((_,j)=>c.done[start+j]).length,18)}</div>
<p>Levels are approximate. <button class=link onclick="placement()">Find your starting point · 16 questions →</button></p>
<div class=units>""")
r("""${btn(icon('sound')+' Finale'+(playHas('bottles',finaleId(h))?' ✓':''),"playOpen('"+finaleId(h)+"')")}</div></section>`
}).join('')}</div>`)
}""","""${btn(icon('lantern')+' Finale game'+(playHas('bottles',finaleId(h))?' ✓':''),"playOpen('"+finaleId(h)+"')")}</div></section>`
}).join('')}</div><h2 class=gap>More for the course</h2><div class="row wrap">${btn(icon('book')+' Grammar & words','referenceOpen()')}${btn('Grammar sentences · '+formRows.length,'formHub()')}</div>${guideShortcuts()}`)
}""")
r("""aria-label="Play lesson ${i+1}, ${esc(lessons[i][0])}${played?', played':''}" title="Play with sound">${icon(played?'check':'sound',18)}</button>`""","""aria-label="Game for lesson ${i+1}, ${esc(lessons[i][0])}${played?', played':''}">${icon(played?'check':'lantern',18)}Game</button>`""")
r("""${btn(icon('sound')+(playHas('signals',lessonId(i))?' Play again':' Play with sound'),"playOpen('"+lessonId(i)+"',()=>learn("+i+"))",'soft gap')}""","""${btn(icon('lantern')+(playHas('signals',lessonId(i))?' Play the game again':' Play the game'),"playOpen('"+lessonId(i)+"')",'soft gap')}""")
r("let c=study(),l=lessons[i];c.last=i;save()\n","let c=study(),l=lessons[i];c.last=i;save();address('lesson/'+(i+1))\n")
r("let c=study(),j=again??(c.steps[i]||0);if(j>=12)return composeLesson(i)\n","let c=study(),j=again??(c.steps[i]||0);if(j>=12)return composeLesson(i)\nif(again==null)address('lesson/'+(i+1)+'/practice')\n")
r("<h2 class=gap>${q.prompt}</h2><p>${q.cue||''}</p><div id=controls>","<h2 class=gap data-here>${q.prompt}</h2><p>${q.cue||''}</p><div id=controls>")
# finishing a lesson
r("let c=study(),l=lessons[i],k='lesson-'+i,ready=c.steps[i]===12\n","let c=study(),l=lessons[i],k='lesson-'+i,ready=c.steps[i]===12\naddress('lesson/'+(i+1)+'/writing')\n")
r("<div class=eyebrow>Writing · Self-review</div><h2>${l[10]}</h2>","<div class=eyebrow>Writing · Self-review</div><h2 data-here>${l[10]}</h2>")
r("<p>${l[2]}</p><label><input id=checkedDA type=checkbox> I reviewed my answer</label></details>${ready?btn(c.done[i]?'Finish review':'Finish lesson · +30 XP','','primary gap','id=finishDA disabled'):","<p>${l[2]}</p></details>${ready?'<label class=checkLine><input id=checkedDA type=checkbox> I compared my text with the example</label>'+btn(c.done[i]?'Finish review':'Finish lesson · +30 XP','','primary','id=finishDA disabled aria-describedby=finishTip')+'<p id=finishTip class=small></p>':")
r("if(f)f.disabled=!review.checked||n<(i===71?200:2)}","if(f){const short=n<(i===71?200:2);f.disabled=!review.checked||short;$('#finishTip').textContent=f.disabled?'To finish: '+[short&&(i===71?'write at least 200 words':'write your text'),!review.checked&&'compare it with the example and tick the box'].filter(Boolean).join(', then ')+'.':''}}")
r("t.oninput=()=>{$('#courseEdits').innerHTML='';db.draft[k]=t.value;localStorage.setItem(localKey,JSON.stringify(db));review.checked=false;count()};review.onchange=count;count()","t.oninput=()=>{$('#courseEdits').innerHTML='';db.draft[k]=t.value;localStorage.setItem(localKey,JSON.stringify(db));if(review)review.checked=false;count()};if(review)review.onchange=count;count()")
r("btn(icon('sound')+' Play this lesson',","btn(icon('lantern')+' Play the game',")
# ---------- one name for the 48 sentences ----------
r("'Words in context',retry?.action||'formHub()'","'Grammar sentences',retry?.action||'formHub()'")
r("['grammar','Words in context','Retry missed sentences'","['grammar','Grammar sentences','Retry missed sentences'")
r("<span>Words in context<small>${formProgress().right} / ${formRows.length} correct · Grammar drills</small></span>","<span>Grammar sentences<small>${formProgress().right} / ${formRows.length} correct</small></span>")
r("btn('Words in context · '+formRows.length+' sentences','formHub()','primary gap')","btn('Grammar sentences · '+formRows.length,'formHub()','primary gap')")
r("<h1>Words in context</h1>","<h1>Grammar sentences</h1>")
# ---------- conversations ----------
r("let s=convoState(),miss=Object.keys(s.retry),start=s.last\n","""let s=convoState(),miss=Object.keys(s.retry)
// Carry on with the one under way, or else the first that is not finished.
let start=s.steps[s.last]?s.last:Math.max(0,dialogues.findIndex((_,i)=>[0,1,2,3].some(j=>!s.solved[i+'-'+j])))
address('conversations')
""")
r("""coursePage(`<div class=eyebrow>Written role-play · ${convoXP()} XP</div><h1>Conversation quests</h1>${playTabs('talk')}<p>Choose a reply, arrange the words and type the missing expression. Each new correct reply earns 5 XP. Answer without help to clear a retry.</p>""","""coursePage(`${playHead('Conversation quests','talk')}<p>Choose a reply, arrange the words and type the missing expression. Each new correct reply earns 5 XP. Answer without help to clear a retry.</p>""")
r("${miss.length?btn('Retry missed · '+miss.length,'talkRetry()'):''}${aiSettings()}</div>","${miss.length?btn('Retry missed · '+miss.length,'talkRetry()'):''}</div>")
r("<small>${count}/4 solved · ${s.steps[i]?'Continue':count===4?'Replay':'Play'} →</small></button>`\n}).join('')}</div>`,'play')","<small>${count}/4 solved · ${s.steps[i]?'Continue':count===4?'Replay':'Play'} →</small></button>`\n}).join('')}</div>`,'play',true)")
r("function coursePage(body,tab='practice'){","function coursePage(body,tab='practice',wide=false){")
r("main.innerHTML='<div class=\"page study\">'+body+'</div>'\n}","main.innerHTML='<div class=\"page study'+(wide?' playPage':'')+'\">'+body+'</div>'\n}")
r("if(!retry){s.last=i;s.steps[i]=j;save()}\n","if(!retry){s.last=i;s.steps[i]=j;save();address('conversations/'+(i+1))}\n")
r("${btn('← Quests','talkHub()','soft compact')}<b>","${btn('← Conversations','talkHub()','soft compact')}<b>")
r("<section class=\"panel body talkStage\"><div class=eyebrow>${d[0]}</div>${meter(j,4)}","<section class=\"panel body talkStage\"><h1>${d[0]}</h1>${meter(j,4)}")
r("<small>${d[2]}</small><h2 lang=da>${question}</h2></div></div>","<small>${d[2]}</small><h2 lang=da data-here>${question}</h2></div></div>")
r("function playTabs(on){\n return '<div class=playTabs>'","// The four Play screens share one heading and one row of choices, always in the same place.\nfunction playHead(title,on){\n return `<div class=playHead><div class=eyebrow>Play</div><h1 tabindex=\"-1\">${title}</h1></div><div class=playTabs>`")
r("aria-current=true':'')).join('')+'</div>'\n}","aria-current=true':'')).join('')+'</div>'\n}")
r("tabs:playTabs,","head:playHead,due:playDue,lessonDone:i=>!!study().done[i],testPassed:h=>study().tests[h]>=5,")
# ---------- settings ----------
r("<h3 class=gap>Lillevig · Games with sound</h3>","<h3 class=gap>Play · Games with sound</h3>")
r(">Clear Lillevig progress</button>",">Clear game progress</button>")
r("confirm('Clear your Lillevig lanterns, lesson games and review dates'","confirm('Clear your lanterns, lesson games, finales and their review dates'")
# ---------- Liv ----------
r("const docked=()=>window.matchMedia('(max-width:680px),(max-height:480px)').matches","const docked=()=>window.matchMedia('(max-width:1023px),(max-height:480px)').matches")
r("/* On a phone nothing floats over the page: Liv's button sits in the header and scrolls away with it. */\n@media(max-width:680px),(max-height:480px){","/* On a phone or a tablet nothing floats over the page: Liv's button sits in the header and scrolls away with it. */\n@media(max-width:1023px),(max-height:480px){")
r("""<button class="action primary" data-liv="'+action+'">'+esc(label)+'</button>'""","""<button class="action '+(welcome?'soft':'primary')+'" data-liv="'+action+'">'+esc(label)+'</button>'""")
# ---------- focus ----------
r("window.addEventListener('hashchange',openStudyLink)\n","""window.addEventListener('hashchange',openStudyLink)
// A new screen takes the keyboard, and a screen reader, to its heading, unless the screen has chosen another place.
new MutationObserver(()=>{
 if(!routed||document.activeElement!==document.body||dialog.open||$('#livDrawer:not([hidden])'))return
 const place=main.querySelector('[data-here]')||main.querySelector('h1')
 if(!place)return
 if(!place.matches('button'))place.tabIndex=-1
 place.focus({preventScroll:true})
}).observe(main,{childList:true})
""")
open(P,'w').write(s);print('ok')
