# On a phone the next question of an exercise starts at the question, not at the page's head again.
import re
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
sub("// A choice that was wrong: it shows that,","""// On a phone, the next question of the same exercise starts at the question, without the page's head above it.
let onward=false
function goOn(go){onward=true;try{go()}finally{onward=false}}
function startAt(el){if(onward&&innerWidth<=720)el?.scrollIntoView({block:'start',behavior:'instant'})}
// A choice that was wrong: it shows that,""")
sub("btn(j===11?'Go to writing':'Continue','drill('+i+')','primary')","btn(j===11?'Go to writing':'Continue','goOn(()=>drill('+i+'))','primary')")
sub("$('#reply').insertAdjacentHTML('afterend','<div id=drillAsk","if(again==null)startAt(main.querySelector('.panel .eyebrow'))\n$('#reply').insertAdjacentHTML('afterend','<div id=drillAsk")
sub("$('#talkNext').onclick=()=>retry?talkHub():j===3?talkResult(i):talkPlay(i,j+1)","$('#talkNext').onclick=()=>retry?talkHub():j===3?talkResult(i):goOn(()=>talkPlay(i,j+1))")
sub("let input=$('#talkInput'),feedback=$('#talkFeedback')","startAt(main.querySelector('.talkStage h1'))\nlet input=$('#talkInput'),feedback=$('#talkFeedback')")
sub("if(r)$('#quizTitle')?.focus({preventScroll:true})\n}","if(r)$('#quizTitle')?.focus({preventScroll:true})\nstartAt(main.querySelector('.step'))\n}")
s=s.replace("'advance()','primary check'","'goOn(advance)','primary check'")
sub("btn(skipLabel,'deferQuestion()','soft compact deferBtn'","btn(skipLabel,'goOn(deferQuestion)','soft compact deferBtn'")
sub("btn('<span aria-hidden=true>←</span><span>Previous</span>','jump(pos-1)'","btn('<span aria-hidden=true>←</span><span>Previous</span>','goOn(()=>jump(pos-1))'")
sub(".letterKeys{display:flex;",".panel .eyebrow,.talkStage h1,.step{scroll-margin-top:14px}.letterKeys{display:flex;")
open(P,'w').write(s)
open('/tmp/a.mjs','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
print(s.count('goOn(advance)'))
