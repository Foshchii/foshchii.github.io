import re
P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# ---------- addresses ----------
r("""function nav(){
 if(vocabHover)vocabClose()""","""// Every main screen has an address, so Back, Forward, reload and a shared link keep the learner's place. A screen calls
// this when it is drawn. Steps inside an exercise or a paper keep the address of the screen they belong to.
// routed: false until the address the page was opened with has been followed. following: an address is being followed.
let routed=false,following=false
function address(place=''){
 const hash=place&&'#'+place
 if(!routed||location.hash===hash)return
 history[following?'replaceState':'pushState'](null,'',location.pathname+location.search+hash)
}
const questPlaces=['values','history','affairs','words','reading','writing','oral','pd3','residence','june','november']
function nav(){
 if(vocabHover)vocabClose()""")
r("""function playLeave(){
 playing=false;game?.stop()
 if(location.hash.startsWith('#lillevig'))history.replaceState(null,'',location.pathname+location.search)
}""","""function playLeave(){playing=false;game?.stop()}""")
r("""let game=null,gameLoad=null,gameTries=0,playing=false,playBack=null""","""let game=null,gameLoad=null,gameTries=0,playing=false""")
r("""function playOpen(path='',back=null){
 if(!playing)playBack=back
""","""function playOpen(path=''){
""")
a=s.index("function home(){dashboard()}");b=s.index("window.addEventListener('hashchange',openStudyLink)")
s=s[:a]+"""function home(){dashboard();address()}
// Opens the screen that the address names: a link, a bookmark, a reload, or the browser's Back and Forward.
function openStudyLink(){
 const place=location.hash.slice(1),[page,number,part]=place.split('/'),i=number-1
 const places={
  '':home,course:()=>courses(stages[i]?i:undefined),grammar:referenceOpen,placement:()=>placement(),
  lesson:()=>!lessons[i]?courses():part==='practice'?drill(i):part==='writing'?composeLesson(i):learn(i),
  chapter:()=>chapters[i]?chapterTest(i):courses(),
  conversations:()=>dialogues[i]?talkPlay(i):talkHub(),
  quest:()=>questOpen(questPlaces.indexOf(number)),
  words:()=>wordsOpen(),vocabulary:vocabHome,
  exams:()=>route('exams'),review:()=>route('review'),progress:()=>route('progress'),
  attempts:attemptHistory,coach:()=>livOpen(),civics:livCivics,practice:focusHub,forms:formHub,daily:dailyStart,
  resources:()=>faq(),topics:themes,residence,citizenship:nationality,papers:paperList,oral:()=>rehearsal(),
  dates:()=>examPlanner(),'dates-pd3':()=>examPlanner('pd3'),'dates-pd2':()=>examPlanner('pd2'),'dates-residence':()=>examPlanner('residence'),'dates-citizenship':()=>examPlanner('citizenship')
 }
 // Older links to one exercise. They open it and leave the address as it was before.
 const shortcuts={
  may2025:()=>paper(mayResidence),chart:()=>chartCoach(),writing:()=>play(5),traffic:()=>play(5,false,5),'writing-2023':()=>play(5,false,3),
  possessives:()=>formRound(6),indirect:()=>formRound(7),join:account,login:account,
  invites:()=>{if(isInviteOwner)showInvites();else{inviteRequested=!user;account()}}
 }
 if(page==='lillevig')return playRoute(place.slice(9))
 following=true
 try{
  if(Object.hasOwn(places,page))return places[page]()
  if(!Object.hasOwn(shortcuts,page))return
  shortcuts[page]()
  if(location.hash==='#'+place)history.replaceState(null,'',location.pathname+location.search)
 }finally{following=false}
}
// A quest that is under way carries on, a timed one with its own clock. Otherwise show it, and let the learner start it.
function questOpen(n){
 if(db.runs['test'+n]?.end>Date.now())return play(n,true)
 if(db.runs[n])return play(n)
 if(n>=7)return route('exams')
 home();if(n>=0)selectStop(n)
}
"""+s[b:]
r("""function route(v){dialog.close();daily=false
if(v==='map')return home()""","""function route(v){dialog.close();daily=false
if(v==='map')return home()""")
r("clearInterval(timer);view=v;r=id=reviewKey=null;nav();scrollTo(0,0)\nlet html=''","clearInterval(timer);view=v;r=id=reviewKey=null;nav();scrollTo(0,0);address(v)\nlet html=''")
# start-up
r("""const studyHash=location.hash
if(!sessionStorage.getItem(sessionKey))openStudyLink()
""","""// Follow the address the page was opened with. A signed-in learner's waits until their own progress has loaded.
function land(){
 if(routed)return
 if(location.hash&&!dialog.open&&!playing)openStudyLink()
 routed=true
}
if(!sessionStorage.getItem(sessionKey))land()
""")
r("sdk.onload=async()=>{await initAuth();if(studyHash&&location.hash===studyHash&&!dialog.open&&!playing)openStudyLink()}","sdk.onload=async()=>{await initAuth();land()}")
r("sdk.onerror=()=>{if(studyHash&&location.hash===studyHash&&!playing)openStudyLink();state(","sdk.onerror=()=>{land();state(")
# the screens
r("function livCivics(){\n coursePage(","function livCivics(){\n address('civics')\n coursePage(")
r("function livOpen(span=1){\n","function livOpen(span=1){\n address('coach')\n")
r("function attemptHistory(){\n","function attemptHistory(){\n address('attempts')\n")
r("function wordsOpen(mode='all'){\n","function wordsOpen(mode='all'){\naddress('words')\n")
r("function vocabHome(){\n","function vocabHome(){\n address('vocabulary')\n")
r("function focusHub(){\n","function focusHub(){\naddress('practice')\n")
r("function formHub(){\n","function formHub(){\n address('forms')\n")
r("function dailyStart(){\nprofile()\n","function dailyStart(){\nprofile();address('daily')\n")
r("function examPlanner(requested){\n","function examPlanner(requested){\n address('dates'+(requested?'-'+requested:''))\n")
r("function referenceOpen(){\n","function referenceOpen(){\naddress('grammar')\n")
r("function placement(sim=false){\n","function placement(sim=false){\naddress('placement')\n")
r("function guidePage(section,body){\n","function guidePage(section,body){\naddress(['resources','topics','residence','citizenship','papers','oral'][section])\n")
r("function chapterTest(h,sim=false){\n","function chapterTest(h,sim=false){\naddress('chapter/'+(h+1))\n")
r("if(n<7)db.last=n\n","if(n<7)db.last=n\naddress('quest/'+questPlaces[n])\n")
r("id=n;[k,a,b]=quests[n];view=n>=7?'exams':'practice'","id=n;[k,a,b]=quests[n];view=n>=7?'exams':'map'")
open(P,'w').write(s);print('ok')
