p='dansk/index.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""// The choice between lessons and words, for the screens that share the Course tab on a phone.""","""// The screens that share the Course tab on a phone.""")
r("""[['lessons','Lessons','courses()'],['words','Words','wordsOpen()']]""","""[['lessons','Lessons','courses()'],['cards','Word cards','wordsOpen()'],['mine','My vocabulary','vocabHome()']]""")
r("""<h1>Word cards</h1>${courseTabs('words')}${btn('My vocabulary · '+vocabEntries().length,'vocabHome()','primary compact')}${btn('Quest map','home()','soft compact')}""",
  """<h1>Word cards</h1>${courseTabs('cards')}${btn('My vocabulary · '+vocabEntries().length,'vocabHome()','primary compact wideOnly')}${btn('Quest map','home()','soft compact wideOnly')}""")
r("""<h1>My vocabulary</h1>${courseTabs('words')}${btn('Course cards','wordsOpen()','soft compact')}""","""<h1>My vocabulary</h1>${courseTabs('mine')}${btn('Course cards','wordsOpen()','soft compact wideOnly')}""")
r("@media(max-width:375px){nav .tab{font-size:14px}}","@media(max-width:375px){nav .tab{font-size:14px}}\n@media(max-width:340px){nav .tab{font-size:13px}}")
open(p,'w').write(s)
t='/home/claude/bench/after.mjs';s=open(t).read()
r("""await p.evaluate(`window.xp=()=>${xp};user=""","""await p.evaluate(`user=""")
r("""state("${acct?'Synced':''}")`);""","""state("${acct?'Synced':''}");for(const e of document.querySelectorAll('nav .badge>span,nav .star>span'))e.firstChild.data='${xp}'`);""")
r("""phone?'Progress, '+xp+' XP':'Progress'""","""phone?'Progress, 0 XP':'Progress'""")
r("""'courses();window.xp=()=>12345;nav();user={id:"u",email:"a@example.com"};state("Synced")'""","""'courses();user={id:"u",email:"a@example.com"};state("Synced");for(const e of document.querySelectorAll("nav .badge>span,nav .star>span"))e.firstChild.data="12480"'""")
r("The choice says Words","The choice says Word cards");r(".textContent)==='Words')",".textContent)==='Word cards')")
r("await L.tap(p.getByRole('button',{name:/^My vocabulary/}),'')","await L.tap('.courseTabs button:nth-child(3)','')")
r("const seen=[];for","const seen=[];await k.locator('nav .logo').focus();for")
open(t,'w').write(s)
import re
q='/home/claude/bench/workflow.yml';w=open(q).read()
w=re.sub(r'part: \[.*\]','part: ["after.mjs . header", "after.mjs . find", "after.mjs . cover", "after.mjs . back", "after.mjs . beginner", "after.mjs . returning", "after.mjs . scan", "old29.mjs . flow", "first.mjs . after D02"]',w);open(q,'w').write(w)
