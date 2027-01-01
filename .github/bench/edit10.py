P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
sub("wordsDue().filter(v=>!v.added||dateKey(0,new Date(v.added))<dateKey()).length","wordsDue().filter(v=>!(v.added>=new Date().setHours(0,0,0,0))).length")
i=s.index(" const ask=(label,q)=>{"); j=s.index(" function draw(){",i)
s=s[:i]+''' const askButton=()=>db.livHidden?'':btn('Ask Liv about this','','soft','id=askLiv')
 function bindAsk(q){
  const b=$('#askLiv')
  if(b)b.onclick=()=>companion.ask(q.prompt+' · Correct: '+q.key+' · '+q.why,'Explain the correct answer and the Danish wording, with one more example.')
 }
'''+s[j:]
sub("${s.wrong.length?ask('Ask Liv about this',s.wrong[0]):''}","${s.wrong.length===1?askButton():''}")
sub("choices:mixWords(v.choices)})));ask('',s.wrong[0])}","choices:mixWords(v.choices)})));bindAsk(s.wrong[0])}")
sub("id=roundGo')+ask('Ask Liv about this',q)\n  ask('',q)","id=roundGo')+askButton()\n  bindAsk(q)")
sub("${s.wrong.length?'The ones you missed are kept in Review.':","${s.wrong.length?db.livOff?'Have another go at the ones you missed.':'The ones you missed are kept in Review.':")
sub("${plan.open.length===1?'One recent answer was':plan.open.length+' recent answers were'} wrong the last time you tried.","${plan.open.length===1?'One question from your recent practice is':plan.open.length+' questions from your recent practice are'} still unsolved.")
sub(".askWrap #livTalk .aiTutor .chatCompose,#livTalk .chatCompose{flex:none}","#livTalk .chatCompose{flex:none}\n#livTalk .chatStarters.guest{display:none}")
open(P,'w').write(s)
