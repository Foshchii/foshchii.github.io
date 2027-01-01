p='dansk/index.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r(".playHead h1{margin:5px 0 0}",""".playHead h1,.study>.eyebrow+h1{margin:5px 0 0}
.study>.eyebrow.gap{margin-bottom:0}
.study>.eyebrow+h1+*{margin-top:18px}
.levelHint{display:flex;flex-wrap:wrap;gap:2px 8px;margin:0 2px 18px}
.levelHint .link{padding:0;text-align:left}
.lanternList{margin-top:12px}""")
r('<p>Levels are approximate. <button class=link onclick="placement()">Find your starting point · 16 questions →</button></p>','<p class=levelHint><span>Levels are approximate.</span> <button class=link onclick="placement()">Find your level · 16 questions →</button></p>')
r("""completed.</p>'+(i%3===2?btn(""","""completed.</p><div class="row wrap gap">'+(i%3===2?btn(""")
r("""'primary'))+(playHas('signals',lessonId(i))?'':' '+btn(icon('lantern')+' Play the game',"playOpen('"+lessonId(i)+"')"))+'</div>')}""","""'primary'))+(playHas('signals',lessonId(i))?'':btn(icon('lantern')+' Play the game',"playOpen('"+lessonId(i)+"')"))+'</div></div>')}""")
r(".checkLine{display:flex;align-items:center;gap:12px;min-height:48px;margin-top:12px;",".checkLine{display:flex;align-items:center;gap:12px;min-height:48px;margin:12px 0;")
r("@media(min-width:651px) and (max-width:1000px){.startWays","@media(min-width:651px) and (max-width:920px){.guideNav.quick{grid-template-columns:repeat(3,minmax(0,1fr))}}\n@media(min-width:651px) and (max-width:1000px){.startWays")
open(p,'w').write(s)
