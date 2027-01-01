p='dansk/index.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# header
r("""onclick="home()">${crest}Danskdag</button><div class=break>""","""onclick="home()">${crest}<span class=brand>Danskdag</span></button><div class=break>""")
r("""`<button class="tab ${view===v?'active':''}" ${v==='review'?'id=reviewTab':''} ${view===v?'aria-current="page"':''} onclick="route('${v}')">${icon(g,19)}${t}</button>`""",
  """`<button class="tab ${v==='words'||v==='progress'?'wideOnly':''}" ${v==='review'?'id=reviewTab':''} data-view=${v} onclick="route('${v}')">${icon(g,19)}${t}</button>`""")
r("""<span class=badge>${icon('star',23)}<span>${xp()}<span class=xpUnit> XP</span></span></span><span class=level>""",
  """<span class="badge wideOnly">${icon('star',23)}<span>${xp()}<span class=xpUnit> XP</span></span></span><button class="star smallOnly" data-view=progress aria-label="Progress, ${xp()} XP" title=Progress onclick="route('progress')">${icon('star',20)}<span>${xp()}<span class=xpUnit> XP</span></span></button><span class=level>""")
r("syncReviewTab();state(status);companion?.sign()\n}","""lightMenu();syncReviewTab();state(status);companion?.sign()
}
// Phones have five tabs: Words is a part of Course there, and the star opens Progress.
const smallMenu=matchMedia('(max-width:650px)')
function lightMenu(){
const at=smallMenu.matches&&view==='words'?'practice':view
for(const b of document.querySelectorAll('nav [data-view]')){
const on=b.dataset.view===at
b.classList.toggle('active',on)
if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
}
}
smallMenu.addEventListener('change',lightMenu)
// The choice between lessons and words, for the screens that share the Course tab on a phone.
function courseTabs(on){
return '<div class="playTabs courseTabs smallOnly">'+[['lessons','Lessons','courses()'],['words','Words','wordsOpen()']].map(([id,name,go])=>btn(name,go,id===on?'primary compact':'soft compact',id===on?'aria-current=true':'')).join('')+'</div>'
}""")
# course and words
r("""<div class=eyebrow>${n} / 72 lessons</div><h1>Learning path</h1>
""","""<div class=eyebrow>${n} / 72 lessons</div><h1>Learning path</h1>${courseTabs('lessons')}
""")
r("""`<div class=page><div class="row between wrap"><h1>Word cards</h1>${btn(""","""`<div class="page wordsPage"><div class="eyebrow smallOnly">Course</div><div class="row between wrap"><h1>Word cards</h1>${courseTabs('words')}${btn(""")
r("""`<div class="page vocabRoot"><div class="row between wrap"><h1>My vocabulary</h1>${btn(""","""`<div class="page vocabRoot wordsPage"><div class="eyebrow smallOnly">Course</div><div class="row between wrap"><h1>My vocabulary</h1>${courseTabs('words')}${btn(""")
# map
r("""<button class=tool onclick="route('exams')">""","""<button class="tool smallOnly" onclick="route('progress')"><span class=toolicon>${icon('chart')}</span><span>Progress<small>Level ${1+Math.floor(xp()/200)} · ${xp()} XP</small></span></button>
<button class=tool onclick="route('exams')">""")
# styles
r("@media(max-width:385px){.stats:has(#livHead) .badge{display:none}}\n","")
r("/* Seven tabs in one row on the narrowest phones. */\n@media(max-width:345px){.tab{font-size:12px;letter-spacing:-.02em}}\n","""@media(min-width:651px){.smallOnly{display:none!important}}
/* A phone's menu: five tabs of equal width, and the star as a button beside Settings. */
@media(max-width:650px){
 .wideOnly{display:none!important}
 nav .tab{flex:1;justify-content:center;font-size:15px;min-height:48px}
 nav .tab.active:after{left:10px;right:10px;width:auto}
 .star{display:flex;align-items:center;gap:4px;min-height:36px;padding:0 8px;border-radius:12px;background:var(--surface);border:1px solid var(--line);color:var(--fg);font-size:14px;white-space:nowrap}
 .star:hover{background:var(--soft)}
 .star.active{background:var(--soft);border-color:var(--accent);color:var(--accent)}
 .star svg{width:18px;height:18px}
 .courseTabs{flex-basis:100%}
 .wordsPage .row>h1{margin:5px 0 0}
}
@media(max-width:375px){nav .tab{font-size:14px}}
@media(max-width:360px){nav:has(#livHead) .logo svg{display:none}}
@media(max-width:375px){nav:has(#livHead):has(.account i) .logo svg{display:block}nav:has(.account i) .brand{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
@media(max-width:340px){nav:has(#livHead) .logo svg{display:block}nav .brand{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
""")
open(p,'w').write(s)
