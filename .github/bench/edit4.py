P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]);s=s.replace(a,b)
a=s.index("// The latest exercise says what the learner was doing.");b=s.index("const [over,title,note,label,go]=card")
s=s[:a]+r"""// The latest exercise says what the learner was doing.
const last=db.activity[days.at(-1)]?.at(-1)||'',kind=last.split(':')[0],due=reviewSummary().total+playDue().length
const places={
archive:['Exams','Past papers','Your answer sheets are saved','paperList()'],simulation:['Exams','Exam room','Practice and timed papers',"route('exams')"],
forms:['Course','Grammar sentences',formProgress().right+' of '+formRows.length+' correct','formHub()'],
card:['Words','Word cards',Object.keys(db.cards).filter(x=>db.cards[x].level>0).length+' of 131 learned','wordsOpen()'],vocabulary:['Words','My vocabulary',vocabEntries().length+' saved words','vocabHome()']}
places.writing=places.chart=places.traffic=['Quest 6 · PD3','Writing studio','Your draft is saved on this device','play(5)']
let card
if(kind==='dialogue'){
const i=convoState().last,n=[0,1,2,3].filter(j=>convoState().solved[i+'-'+j]).length
card=n<4?['Conversation · '+dialogues[i][1],dialogues[i][0],n+' of 4 replies solved','talkPlay('+i+')']:['Play','Conversation quests',Object.keys(convoState().solved).length+' of 32 replies solved','talkHub()']
}else if(kind==='play'&&!/^play:[lt]\d/.test(last))card=['Play','Lillevig harbour',playCount('lit')+' of 8 lanterns lit','playOpen()']
else if(/^\d+$/.test(kind)||!last&&Object.keys(db.runs).length){
const n=nextTrail(),[,from,to]=quests[n]
card=['Quest '+(trails.indexOf(n)+1)+' · '+(n<3?'Citizenship':'PD3'),names[n],n<5?Object.keys(db.runs[n]?.locked||{}).length+' of '+(to-from)+' answered':n===5?'Email and essay':'Written notes','play('+n+')']
}else if(Object.hasOwn(places,kind))card=places[kind]
else{
const played=Number(last.match(/^play:l(\d+)/)?.[1]||0)-1,from=c.steps[c.last]||played<0?c.last:played
let i=!c.done[from]?from:lessons.findIndex((_,j)=>j>from&&!c.done[j])
if(i<0)i=lessons.findIndex((_,j)=>!c.done[j])
card=i<0?['Course','All 72 lessons done','Play the games, or revisit a chapter','courses()','Open course']:['Lesson '+(i+1)+' · '+stages[Math.floor(i/18)],lessons[i][0],c.steps[i]?c.steps[i]+' of 12 activities done':lessons[i][1],'learn('+i+')',c.steps[i]?'Continue lesson':'Start lesson']
}
"""+s[b:]
r("const [over,title,note,label,go]=card","const [over,title,note,go,label='Continue']=card")
r(".playHead h1:focus,.playPage .playTabs+*{outline:none}\n","")
open(P,'w').write(s)
a=s.index('<script>')+8;b=s.rindex('</script></body>');open('/tmp/app.js','w').write(s[a:b])
