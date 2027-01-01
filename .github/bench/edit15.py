# What the learner runs showed: small, clear fixes in the exercises.
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
# 1. The level test shared its name with its address, so the browser scrolled past its heading.
assert s.count("'#placement'")==0 or True
s=s.replace("$('#placement')","$('#levelTest')"); sub("<form id=placement>","<form id=levelTest>")
import re
print('left #placement',[s[m.start()-30:m.end()+30] for m in re.finditer(r'#placement',s)])
# 2. A skills check with word tiles kept its Submit button after the results.
sub("form.querySelector('button').remove();form.onsubmit=e=>e.preventDefault()\ncompleteSimulation()","form.querySelector(':scope > button').remove();form.onsubmit=e=>e.preventDefault()\ncompleteSimulation()")
# 3. Practice or skills check is chosen above the question, not between the question and the answers.
sub("$('#controls').insertAdjacentHTML('beforebegin',modePicker(\"miniTest('lesson',\"+i+\")\",0,false,'Skills check'))\n","")
sub("coursePage(lessonHead(i)+`<section class=\"panel body\"><div class=eyebrow>${j+1} / 12 · ${q.type}</div>","coursePage(lessonHead(i)+`<section class=\"panel body\">${modePicker(\"miniTest('lesson',\"+i+\")\",0,false,'Skills check')}<div class=\"eyebrow gap\">${j+1} / 12 · ${q.type}</div>")
sub("$('#talkInput').insertAdjacentHTML('beforebegin',modePicker(\"miniTest('talk',\"+i+\")\",0,false,'Skills check'))\n","")
sub("<section class=\"panel body talkStage\"><h1>${d[0]}</h1>${meter(j,4)}","<section class=\"panel body talkStage\">${modePicker(\"miniTest('talk',\"+i+\")\",0,false,'Skills check')}<h1>${d[0]}</h1>${meter(j,4)}")
# 4. Lesson activities: the wrong choice is marked and keeps the keyboard, and the answer is never off the screen.
sub("'</p>';return}\nif(again!=null){if(!usedHint)","'</p>';bring(reply);return}\nif(again!=null){if(!usedHint)")
sub("controls.innerHTML='';reply.innerHTML='<div class=reading>✓ '+q.full+'<br>'","controls.innerHTML='';reply.innerHTML='<div class=\"note good\"><b>✓ Correct</b><br>'+q.full+'<br>'")
sub("btn('Back to review',\"route('review')\",'primary');return}","btn('Back to review',\"route('review')\",'primary');bring(reply);reply.querySelector('.primary').focus({preventScroll:true});return}")
sub("reply.innerHTML=`<div class=reading><b>✓ Correct</b><br>${q.full}","reply.innerHTML=`<div class=\"note good\"><b>✓ Correct</b><br>${q.full}")
sub("reply.querySelector('button').focus()\n}\nif(q.choices)","reply.querySelector('button').focus({preventScroll:true});bring(reply)\n}\nif(q.choices)")
sub("b.onclick=()=>{b.disabled=true;check(s)};controls.append(b)})}","b.onclick=()=>{if(b.classList.contains('tried'))return;if(normDA(s)!==normDA(q.key))tried(b);check(s)};controls.append(b)})}")
# 5. Conversations: the same.
sub("'Check word '+(pos+1)+' · '+cueWord(expected[pos])))+'</div>'\nreturn}","'Check word '+(pos+1)+' · '+cueWord(expected[pos])))+'</div>'\nbring(feedback)\nreturn}")
sub("$('#talkNext').focus({preventScroll:true})\n}","$('#talkNext').focus({preventScroll:true});bring(feedback,actions)\n}")
sub("b.onclick=()=>{if(n!==2)b.disabled=true;respond(row[n],row[n+1])}})","b.onclick=()=>{if(b.classList.contains('tried'))return;if(n!==2)tried(b);respond(row[n],row[n+1])}})")
sub("esc(hintLevel===1?(typed?row[4]:choice?rule:'Start with “'+target.split(' ')[0]+'”. '+rule):cueWord(target))+'</div>'}","esc(hintLevel===1?(typed?row[4]:choice?rule:'Start with “'+target.split(' ')[0]+'”. '+rule):cueWord(target))+'</div>';bring(feedback)}")
# 6. Tests with many boxes: Enter goes to the next box, a box may stay empty, and the corrections are easy to find.
sub("<input required autocomplete=off spellcheck=false lang=da></label><div class=correction>","<input autocomplete=off autocapitalize=none spellcheck=false lang=da></label><div class=correction>")
sub("$('#unitTest').onsubmit=e=>{\ne.preventDefault();let score=0","nextBox($('#unitTest'));letterKeys($('#unitTest'))\n$('#unitTest').onsubmit=e=>{\ne.preventDefault();const blank=[...e.target.querySelectorAll(':scope > .panel > label > input')].filter(x=>!x.value.trim()).length;if(blank&&!confirm('Submit with '+blank+' unanswered question'+(blank===1?'':'s')+'?'))return\nlet score=0")
sub("el.parentNode.nextElementSibling.innerHTML='<div class=reading>'+(yes?'✓ Correct':'Review · '+q.key)","el.parentNode.nextElementSibling.innerHTML='<div class=\"note '+(yes?'good':'bad')+'\">'+(yes?'✓ Correct':'Review · '+q.key)")
sub("$('#grade').innerHTML='<h2 class=gap>'+score+'/6 · '+(score>=5?'Passed':'Review the corrections')+'</h2>'+","$('#grade').innerHTML='<h2 class=gap>'+score+'/6 · '+(score>=5?'Passed':'Review the corrections')+'</h2>'+(score<6?btn('See what was wrong · '+(6-score),'firstWrong()','gap')+' ':'')+")
sub("$('#levelTest').onsubmit=e=>{\ne.preventDefault()","nextBox($('#levelTest'));letterKeys($('#levelTest'))\n$('#levelTest').onsubmit=e=>{\ne.preventDefault()")
# 7. Danish letters under every box where a Danish answer is typed
sub("controls.querySelector('form').onsubmit=e=>{e.preventDefault();check(e.target.querySelector('input').value)}","letterKeys(controls)\ncontrols.querySelector('form').onsubmit=e=>{e.preventDefault();check(e.target.querySelector('input').value)}")
sub(" if(step)field.focus()\n"," letterKeys(form)\n  if(step)field.focus()\n")
sub("let input=host.querySelector('input');input.focus()\n","let input=host.querySelector('input');letterKeys(host);input.focus()\n")
sub("$('#simForm').onsubmit=e=>{","nextBox($('#simForm'));letterKeys($('#simForm'))\n$('#simForm').onsubmit=e=>{")
# --- the helpers
sub("// A sentence exercise with words to put in order","// A sentence exercise with words to put in order") if s.count("// A sentence exercise with words to put in order")==1 else None
HELP="""// Small helps that every exercise shares.
// Brings a reply, and the button after it, onto the screen when they would be below it.
function bring(...parts){
 const top=parts[0].getBoundingClientRect().top,low=Math.max(...parts.map(el=>el.getBoundingClientRect().bottom))+16,room=window.visualViewport?.height||innerHeight
 const by=top<8?top-16:low>room?Math.min(low-room,top-16):0
 if(by)scrollBy({top:by,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
}
// A choice that was wrong: it shows that, and keeps the keyboard where it is.
function tried(b){b.classList.add('tried');b.setAttribute('aria-disabled','true');b.insertAdjacentHTML('beforeend','<span class=spacer>'+icon('cross')+'</span><span class=planReader> Not this one.</span>')}
function firstWrong(){const el=main.querySelector('.correction .bad');if(!el)return;const panel=el.closest('.panel');panel.tabIndex=-1;panel.focus({preventScroll:true});panel.scrollIntoView({block:'start'})}
// In a test with many boxes, Enter goes on to the next one. Only the last one hands the test in.
function nextBox(form){
 const boxes=[...form.querySelectorAll('input')].filter(el=>/^(text|)$/.test(el.getAttribute('type')||''))
 boxes.forEach((el,i)=>{el.enterKeyHint=i+1<boxes.length?'next':'done';el.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||i+1>=boxes.length)return;e.preventDefault();boxes[i+1].focus()})})
}
// æ, ø and å for a keyboard that lacks them. With several boxes, one row follows the box in use.
function letterKeys(box){
 const fields=[...box.querySelectorAll('input')].filter(el=>/^(text|)$/.test(el.getAttribute('type')||'')),row=document.createElement('div')
 if(!fields.length)return
 row.className='letterKeys';row.setAttribute('role','toolbar');row.setAttribute('aria-label','Danish letters')
 row.innerHTML=['æ','ø','å'].map((c,i)=>'<button type=button class=danishKey lang=da tabindex='+(i?-1:0)+'>'+c+'</button>').join('')
 const keys=[...row.children];let field=fields[0]
 // The box keeps the keyboard, so a phone's keyboard stays open.
 row.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()})
 row.addEventListener('mousedown',e=>e.preventDefault())
 row.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||field.disabled)return;if(field.maxLength>0&&field.value.length>=field.maxLength)return
  field.setRangeText(b.textContent,field.selectionStart,field.selectionEnd,'end');field.dispatchEvent(new Event('input',{bubbles:true}));field.focus({preventScroll:true})})
 row.addEventListener('keydown',e=>{const at=keys.indexOf(document.activeElement),to=e.key==='ArrowRight'?at+1:e.key==='ArrowLeft'?at-1:-1;if(at<0||!keys[to])return;e.preventDefault();keys[at].tabIndex=-1;keys[to].tabIndex=0;keys[to].focus()})
 const place=el=>{field=el;if(el.nextElementSibling!==row)el.after(row)}
 if(fields.length===1)place(field)
 else fields.forEach(el=>el.addEventListener('focus',()=>place(el)))
}
// Keys, while the exercise has the keyboard: 1 to 9 choose an answer, Enter then checks it, and letters go into the one empty box.
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat||e.key.length!==1||dialog.open||$('#livDrawer:not([hidden])'))return
 const from=e.target
 if(!main.contains(from)||from.closest('input,textarea,select,[contenteditable],.wordTile'))return
 const seen=el=>el.getClientRects().length>0
 if(/^[1-9]$/.test(e.key)){
  const choices=[...main.querySelectorAll('#options .answer,#controls .answer,#talkInput .talkChoice,#lvQuest .talkChoice')].filter(seen),b=choices[e.key-1]
  if(!b||b.disabled)return
  e.preventDefault();b.focus({preventScroll:true});b.click()
  if(b.closest('#options'))$('.check:not(:disabled)')?.focus({preventScroll:true})
  return
 }
 if(!/\\p{L}/u.test(e.key))return
 const boxes=[...main.querySelectorAll('#controls input,#talkText,#formAnswer,#recall,#vResponse input')].filter(el=>seen(el)&&!el.disabled)
 if(boxes.length===1)boxes[0].focus()
})
"""
i=s.index("function wordBuilder(box,"); i=s.rfind("\n",0,i)+1
# go above the comment lines that belong to wordBuilder
while s[s.rfind("\n",0,i-1)+1:i].startswith("//"): i=s.rfind("\n",0,i-1)+1
s=s[:i]+HELP+s[i:]
sub(".danishKey{color:var(--accent);",".letterKeys{display:flex;gap:8px;margin:10px 0 0}.letterKeys .danishKey{min-width:44px;min-height:44px;font-size:18px;touch-action:manipulation}input:disabled+.letterKeys{display:none}.answer.tried,.talkChoice.tried{opacity:1;border-color:var(--bad,#ec7365);color:var(--sub);cursor:default}.answer.tried .spacer,.talkChoice.tried .spacer{margin-left:auto;color:#d2483e}.talkChoice.tried>span:nth-child(2){text-decoration:line-through}\n.danishKey{color:var(--accent);")
open(P,'w').write(s)
open('/tmp/a.mjs','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
