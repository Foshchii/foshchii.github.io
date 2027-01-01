# Second part of what the learner runs showed.
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
# letters also under the larger writing boxes, there with capitals
sub(" const fields=[...box.querySelectorAll('input')].filter(el=>/^(text|)$/.test(el.getAttribute('type')||'')),row=document.createElement('div')"," const fields=[...box.querySelectorAll('input,textarea')].filter(el=>el.localName==='textarea'||/^(text|)$/.test(el.getAttribute('type')||'')),row=document.createElement('div')")
sub(" row.innerHTML=['æ','ø','å'].map("," row.innerHTML=[...(fields[0].localName==='textarea'?'æøåÆØÅ':'æøå')].map(")
sub("let t=$('#composition'),review=$('#checkedDA')","letterKeys($('#composition').parentElement)\nlet t=$('#composition'),review=$('#checkedDA')")
sub("let t=$('textarea');t.value=db.draft[name]||'';addAI($('#oralHelp')","let t=$('textarea');letterKeys(t.parentElement);t.value=db.draft[name]||'';addAI($('#oralHelp')")
sub("   let draft=$('#chartDraft');draft.value=","   let draft=$('#chartDraft');letterKeys(draft.parentElement);draft.value=")
sub("  let form=$('#chartForm')\n","  let form=$('#chartForm')\n  letterKeys(form)\n")
i=s.index("$('#notePad').innerHTML=`<label for=noteText"); j=s.index("\n",i); s=s[:j]+"\nletterKeys($('#notePad'))"+s[j:]
# a check whose answer appears further down is brought onto the screen
sub("\"mountCoach($('#composition'),$('#courseEdits') )\"","\"mountCoach($('#composition'),$('#courseEdits'));bring($('#courseEdits'))\"")
sub("\"mountCoach($('#noteText'),$('#coachResults'))\"","\"mountCoach($('#noteText'),$('#coachResults'));bring($('#coachResults'))\"")
# word cards: the keyboard goes on to the next step, and the buttons are on the screen
sub("$('#flip').innerHTML=btn('Again','rate(false)')+btn('I knew it','rate(true)','primary')\n","$('#flip').innerHTML=btn('Again','rate(false)','','aria-describedby=meaning')+btn('I knew it','rate(true)','primary','aria-describedby=meaning')\n$('#flip').lastElementChild.focus({preventScroll:true});bring($('#meaning'),$('#flip'))\n")
sub("$('.cardface form').hidden=true\n}","$('.cardface form').hidden=true\n$('#flip button').focus({preventScroll:true});bring($('#wordResult'),$('#flip'))\n}")
sub("host.innerHTML=`<p>${ok?'✓ Correct':'You typed “'+esc(input.value)+'” · Expected'} <strong lang=da>${esc(v.word)}</strong></p><button class=\"action primary\">Continue</button>`","host.innerHTML=`<p class=\"note ${ok?'good':'bad'}\">${ok?'✓ Correct ·':'You typed “'+esc(input.value)+'” · The word is'} <strong lang=da>${esc(v.word)}</strong></p><button class=\"action primary\">Continue</button>`")
sub("host.innerHTML=`<p class=vMeaning>${esc(v.meaning)}</p><div class=\"row wrap gap\"><button class=\"action soft\">Again</button><button class=\"action primary\">I knew it</button></div>`","host.innerHTML=`<p class=vMeaning id=vMeaning>${esc(v.meaning)}</p><div class=\"row wrap gap\"><button class=\"action soft\" aria-describedby=vMeaning>Again</button><button class=\"action primary\" aria-describedby=vMeaning>I knew it</button></div>`")
sub("host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{grade(!!i);index++;next()})","host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{grade(!!i);index++;next()});host.querySelector('.primary').focus({preventScroll:true})")
sub(".vStudy .row{justify-content:center}",".vStudy .row{justify-content:center}#vResponse{display:grid;justify-items:center;gap:12px}#vResponse>:is(form,.vMeaning,.note){width:100%}#vResponse>form{flex-wrap:wrap}#vResponse .letterKeys{order:3;width:100%;justify-content:center;margin:0}")
sub(".vocabRoot form{display:flex;gap:8px;align-items:center;margin-top:8px}",".vocabRoot form{display:flex;gap:8px;align-items:center;margin-top:8px}.vocabRoot form .action{flex:none;white-space:nowrap}#vResponse form input{flex:1;min-width:0}")
# grammar sentences: right and wrong look different, and the full stop stays with its gap
sub("out.innerHTML=`<div class=reading><strong>${ok?'✓ Correct':'Correct form · '+key}</strong>","out.innerHTML=`<div class=\"note ${ok?'good':'bad'}\"><strong>${ok?'✓ Correct':'Correct form · '+key}</strong>")
sub("data-liv-topic=\"${esc(q.prompt)}\">${sentence.replace('___','<span class=\"wordGap\">___</span>')}</h1>","data-liv-topic=\"${esc(q.prompt)}\">${sentence.replace(/___([.,?!]?)/,'<span class=noBreak><span class=\"wordGap\">___</span>$1</span>')}</h1>")
sub(".wordGap{display:inline-block;",".noBreak{white-space:nowrap}.wordGap{display:inline-block;")
# answer sheets: the number keeps its full stop; the long test name breaks between its words
sub("<div class=sheetItem><label>${num(j)}. ${finished?(result.ok[j]?'✓':'×'):''}","<div class=sheetItem><label><span class=noBreak>${num(j)}. ${finished?(result.ok[j]?'✓':'×'):''}</span>")
sub("${n===0?'':'<h2>'+name+'</h2>'}","${n===0?'':'<h2>'+name.replace('skabsp','skabs&shy;p')+'</h2>'}")
# quizzes: a wrong answer says why at once
sub("icon('bulb',18)} Explain</button></div><div hidden><p>","icon('bulb',18)} Explain</button></div><div ${ok?'hidden':''}><p>")
sub("<button onclick=\"explain(this)\" aria-expanded=false class=row>","<button onclick=\"explain(this)\" aria-expanded=${!ok} class=row>")
# lessons and conversations: say what the wrong word means, and when it is only the spelling
sub("reply.innerHTML='<p><b>Try again.</b> '+(q.rule|| (q.passage?'Read the passage again.':'Match the word used in this lesson.'))+'</p>';bring(reply);return}","reply.innerHTML='<div class=\"note bad\"><b>Try again.</b> '+(almost(s,q.key)||(q.choices?otherWord(i,s):'')||q.rule||(q.passage?'Read the passage again.':'Match the word used in this lesson.'))+'</div>';bring(reply);return}")
sub("feedback.innerHTML='<div class=\"talkNote\"><b>Try again</b><br>'+esc(reason||(","feedback.innerHTML='<div class=\"talkNote\"><b>Try again</b><br>'+esc(reason||(typed&&almost(v,target))||(")
sub("function firstWrong(){","""// Typed nearly right: the wrong letters are worth a word of their own, before the rule.
function almost(typed,key){
 const a=normDA(typed),b=normDA(key),fold=t=>t.replace(/æ|ae/g,'a').replace(/ø|oe/g,'o').replace(/å|aa/g,'a')
 if(a===b||b.length<4)return ''
 if(fold(a)===fold(b))return 'Almost. Check the letters æ, ø and å.'
 // One letter too many, missing or different, or two that changed places.
 let i=0;while(i<a.length&&a[i]===b[i])i++
 let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}
 const p=a.slice(i,x),q=b.slice(i,y)
 return p.length+q.length<3&&p.length<2&&q.length<2||p.length===2&&q.length===2&&p[0]===q[1]&&p[1]===q[0]?'Almost. Check the spelling.':''
}
// The lesson's own word for the choice that was wrong.
function otherWord(i,s){
 const pair=lessons[i][3].split(';').map(p=>p.split('=')).find(p=>p[1]&&p.includes(s))
 return pair?'“'+esc(s)+'” is “'+esc(pair[0]===s?pair[1]:pair[0])+'”.':''
}
function firstWrong(){""")
open(P,'w').write(s)
import re
open('/tmp/a.mjs','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
