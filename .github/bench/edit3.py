P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:130]);s=s.replace(a,b)
r("function courses(stage,picked=stage!=null){\n","// here: 'level' after a press on a level, or the chapter the learner comes back to.\nfunction courses(stage,here){\n")
r("btn(s,'courses('+j+')',j===stage?'primary':'soft','aria-pressed='+(j===stage)+(j===stage&&picked?' data-here':''))","btn(s,'courses('+j+\",'level')\",j===stage?'primary':'soft','aria-pressed='+(j===stage)+(j===stage&&here==='level'?' data-here':''))")
r("<div class=eyebrow>Chapter ${h+1}</div><h2>${title}</h2>${lessons.slice(b,b+3)","<div class=eyebrow>Chapter ${h+1}</div><h2 ${here===h?'data-here':''}>${title}</h2>${lessons.slice(b,b+3)")
r("${btn('Grammar sentences · '+formRows.length,'formHub()')}</div>${guideShortcuts()}`)\n}","${btn('Grammar sentences · '+formRows.length,'formHub()')}</div>${guideShortcuts()}`)\nif(typeof here==='number')main.querySelector('h2[data-here]')?.closest('section').scrollIntoView()\n}")
r("function chapterHead(h){return btn('← Course','courses('+Math.floor(h/6)+')')","function chapterHead(h){return btn('← Course','courses('+Math.floor(h/6)+','+h+')')")
r("function lessonHead(i){return btn('← '+chapters[Math.floor(i/3)],'courses('+Math.floor(i/18)+')')","function lessonHead(i){return btn('← '+chapters[Math.floor(i/3)],'courses('+Math.floor(i/18)+','+Math.floor(i/3)+')')")
r("coursePage(btn('← Course','courses('+Math.floor(h/6)+')')+`<h1 class=gap>${chapters[h]}</h1>","coursePage(btn('← Course','courses('+Math.floor(h/6)+','+h+')')+`<h1 class=gap>${chapters[h]}</h1>")
# ---------- styles ----------
r(".lessonPlay{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:13px;background:var(--soft);color:var(--accent)}",".lessonPlay{flex:none;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 12px 0 10px;border-radius:13px;background:var(--soft);color:var(--accent);font-size:14px}")
r(".playTabs{display:flex;",""".playHead{margin:0 0 4px}
.playHead h1{margin:5px 0 0}
.playHead h1:focus,.playPage .playTabs+*{outline:none}
.playPage{max-width:none}
.playPage .lvWorld .panel{margin:0}
.playPage .units{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 18px}
main :is(h1,h2)[tabindex="-1"]:focus{outline:none}
.startCard,.nextCard{padding:20px 22px;margin:0 0 16px}
.startCard>.row{align-items:center;gap:14px}
.startCard .livSprite{width:58px;flex:none}
.startCard h2{margin:0;font-size:22px}
.startCard p{margin:3px 0 0;color:var(--sub)}
.startWays{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}
.startWays button{display:flex;align-items:center;gap:11px;text-align:left;padding:12px;min-height:64px;border:1.5px solid var(--line);border-radius:16px;background:var(--surface)}
.startWays button:hover{border-color:var(--accent);background:var(--soft)}
.startWays button:first-child{border-color:var(--accent)}
.startWays :is(strong,small){display:block;line-height:1.3}
.startWays small{color:var(--sub);margin-top:2px;font-weight:500}
.nextCard{display:flex;align-items:center;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;background:linear-gradient(115deg,var(--surface),var(--soft))}
.nextCard h2{margin:3px 0;font-size:23px}
.nextCard small{color:var(--sub);font-size:14px}
.nextCard .action{min-height:46px}
.islands+.playTiles{margin:24px 0 0}
.checkLine{display:flex;align-items:center;gap:12px;min-height:48px;margin-top:12px;font-weight:650;cursor:pointer}
.study .checkLine input{width:22px;height:22px;flex:none;accent-color:var(--accent)}
.talkStage h1{font-size:22px;margin:0}
.playTabs{display:flex;""")
r(".playTabs{gap:5px;margin:14px 0}",".playTabs{gap:5px;margin:12px 0 14px}.startWays{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.startWays button{padding:10px;gap:9px}.startWays .toolicon{display:none}.startCard,.nextCard{padding:16px}.startCard h2{font-size:19px}.startCard p{font-size:14px}.startCard .livSprite{width:46px}.nextCard .row{width:100%}.nextCard .primary{flex:1}")
r("@media(max-width:650px){.lvWorld{margin-top:-6px}.intro .statline{display:flex;gap:16px}}","@media(max-width:650px){.intro .statline{display:flex;gap:16px}}\n@media(min-width:651px) and (max-width:1000px){.startWays{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(min-width:850px){.lanternList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}}")
open(P,'w').write(s)
# ---------- the game ----------
P='/home/claude/foshchii.github.io/dansk/lillevig/game.js';s=open(P).read()
r("""page(`<div class="row between wrap intro"><div><div class="eyebrow">The harbour on your quest map</div><h1>Lillevig</h1></div>
      <div class="row statline"><span>${icon("lantern", 18)} ${n} / 8 lanterns</span><span>${icon("check", 19)} ${stories.filter(z => z.paths.every(p => lit[p.id])).length} / 4 places</span></div></div>
    ${host.tabs("harbour")}${host.offer()}""","""page(`${host.head("Lillevig harbour", "harbour")}${host.offer()}""")
r("""aria-labelledby="lvTitle"></section></div>${note}`, "study");""","""aria-labelledby="lvTitle"></section></div>${note}`, wide);""")
r("""function page(html, css = "page study") {""","""const wide = "page study playPage";
function page(html, css = "page study") {""")
r("""page(`<h1 tabindex="-1">A new situation</h1>${host.tabs("lanterns")}<section""","""page(`${host.head("A new situation", "lanterns")}<section""")
r("""page(`<h1 tabindex="-1">Lanterns</h1>${host.tabs("lanterns")}<p>""","""page(`${host.head("Lanterns", "lanterns")}<p>""")
r("""page(`<h1 tabindex="-1">Quick pairs</h1>${host.tabs("pairs")}<section""","""page(`${host.head("Quick pairs", "pairs")}<section""")
r("""${meter(earned.length, 8)}
    ${paths.map(p => {""","""${meter(earned.length, 8)}
    <div class="lanternList">${paths.map(p => {""")
r("""<strong class="link">${entry ? "Encore →" : "Play →"}</strong></button>`;
    }).join("")}</section>${note}`);""","""<strong class="link">${entry ? "Encore →" : "Play →"}</strong></button>`;
    }).join("")}</div></section>${note}`, wide);""")
r("""${host.btn("Harbour", "playOpen()")}</div>` : ""}</section>${note}`);""","""${host.btn("Harbour", "playOpen()")}</div>` : ""}</section>${note}`, wide);""")
a=s.index('page(`${host.head("A new situation"');b=s.index(';',s.index('${note}`',a));s=s[:b-1]+', wide)'+s[b:]
r("""${n ? `${n} of 8 lanterns. They stay lit if you take a break.` : "Each place has a story with two endings."}""","""${n ? "They stay lit if you take a break." : "Each place has a story with two endings."}""")
r("""<strong>${n === 8 ? "The harbour is glowing" : "Light up the harbour"}</strong>""","""<strong>${n === 8 ? "The harbour is glowing" : n ? `${n} of 8 lanterns lit` : "Light up the harbour"}</strong>""")
r("""host.btn(esc(next.label) + " →", `playOpen('${next.id}')`, "primary")""","""host.btn("Next: " + esc(next.label) + " →", `playOpen('${next.id}')`, "primary")""")
r("""act("Another role at " + esc(x.level), "deal", x.id)""","""act("Role-play from another lesson", "deal", x.id)""")
# what comes after a game
r("""  else if (kind === "encore") buttons.push(host.btn("My lanterns →", "playOpen('lanterns')", "primary"));
  else {
    const next = nextMail(item);
    buttons.push(next ? host.btn((next.number ? "Next lesson game" : "Chapter finale") + " →", `playOpen('${next.id}')`, "primary") : host.btn("Course →", `courses(${host.stage(lessonOf(item))})`, "primary"));
    if (item.number) buttons.push(host.btn("Role-play", `playOpen('twist/${item.id}')`), host.btn("Lesson activities", `learn(${item.number - 1})`));
    else {""","""  else {
    // One main step: the next review while there are any, then the lesson or test this game belongs to, then the next game.
    const due = now.due ? host.due() : [], choices = [];
    if (now.due) choices.push(due.length ? [`Next review · ${due.length} left →`, `playOpen('${due[0][0]}')`] : ["Back to Review →", "route('review')"]);
    if (kind === "encore") choices.push(["My lanterns", "playOpen('lanterns')"]);
    else {
      const next = nextMail(item), lesson = lessonOf(item), chapter = item.chapter - 1;
      const own = item.number ? ["Lesson activities", `learn(${lesson})`] : ["Chapter test", `chapterTest(${chapter})`];
      const onward = next ? [next.number ? "Next lesson game" : "Chapter finale", `playOpen('${next.id}')`] : ["Course", `courses(${host.stage(lesson)})`];
      choices.push(...((item.number ? host.lessonDone(lesson) : host.testPassed(chapter)) ? [onward, own] : [own, onward]));
      if (item.number) choices.push(["Role-play", `playOpen('twist/${item.id}')`]);
    }
    buttons.push(...choices.map(([label, go], i) => host.btn(label + (i || label.endsWith("→") ? "" : " →"), go, i ? "soft" : "primary")));
    if (kind === "lesson" && !item.number)""")
r("""      buttons.push(host.btn("Chapter test", `chapterTest(${item.chapter - 1})`));
    }
    buttons.push(act("Play again", "again", "", "link compact"));
  }""","""    if (kind === "lesson") buttons.push(act("Play again", "again", "", "link compact"));
  }""")
r("""  now = { kind: "lesson", item: x, task: x.task,""","""  now = { kind: "lesson", item: x, task: x.task, due: isDue(state().signals[x.id]),""")
r("""now = { kind: "encore", path, task: path.echo,""","""now = { kind: "encore", path, task: path.echo, due: isDue(state().lit[path.id]),""")
open(P,'w').write(s);print('ok')
