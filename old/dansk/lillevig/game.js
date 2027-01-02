// Lillevig, the harbour on Danskdag's quest map: eight story endings, a game with sound for each of the 72 course
// lessons and a finale for each of the 24 chapters.
//
// Danskdag (../index.html) owns the page, the menu, the settings, the XP and the saved progress. It loads this file on
// the first visit and passes itself in as `host`, so nothing here draws its own header or writes to storage.
// Words and answers are in content.json. When a spoken line changes, replace its recording in audio/ too:
// l21.mp3 is a lesson's clue and l21a.mp3 the sample reply of its role-play.

const file = name => new URL(name, import.meta.url);

export async function createGame(host) {
// A page that was open before the sentence builder came has none to lend: load it again, once.
if (!host.words && !sessionStorage.getItem("lillevig.fresh")) { sessionStorage.setItem("lillevig.fresh", "1"); location.reload(); }
const [data, sprite] = await Promise.all(["content.json", "art.svg"].map(async name => {
  const reply = await fetch(file(name));
  if (!reply.ok) throw new Error(name + " did not load");
  return name.endsWith("json") ? reply.json() : reply.text();
}));
document.body.insertAdjacentHTML("afterbegin", sprite + '<div id="lvHeard" role="status"></div>');

const { main, esc, icon, meter, shuffle, today } = host;
const $ = (sel, parent = main) => parent.querySelector(sel);
const byId = (list, id) => list.find(x => x.id === id);
const { stories, signals, bottles } = data;
const paths = stories.flatMap(s => s.paths);
const storyOf = path => stories.find(s => s.paths.includes(path));
const art = (id, css = "") => `<svg aria-hidden="true" class="${css}"><use href="#lv-${id}"/></svg>`;
const da = text => `<span lang="da">${esc(text)}</span>`;
const act = (label, name, arg = "", style = "soft", extra = "") => host.btn(label, `game.act('${name}','${arg}')`, style, 'type="button" ' + extra);
const state = () => host.state();

// ---------- progress ----------
// A replay on the same day is practice. Coming back on a later day moves the next visit further away.
function schedule(old, helped) {
  const n = helped ? 0 : Math.min(4, (old?.n ?? -1) + 1);
  return { n, due: today([1, 3, 7, 14, 30][n]), seen: today(), first: old?.first || today(),
    recalled: !!old?.recalled || (!helped && !!old && old.seen < today()) };
}
const when = due => due === today(1) ? "tomorrow" : (host.locale ? "" : "on ") + new Date(due + "T12:00").toLocaleDateString(host.locale || "en-GB", { day: "numeric", month: (host.locale || "en-GB") === "en-GB" ? "short" : "long" });
const isDue = entry => !!entry && entry.due <= today();
// Seeing the answer is fine, but it earns no XP until the learner solves it.
function credit(entry, old, shown) {
  if (shown && (!old || old.shown)) entry.shown = true;
  else delete entry.shown;
  return entry;
}
const fresh = () => ({ step: 0, branch: -1, helped: false, attempt: {} });

// ---------- what is on the page ----------
// The puzzle being played: a story step, a lantern's encore, a lesson or a chapter finale.
let now = null;

function story() {
  const s = byId(stories, state().at) || stories[0], saved = state().rounds[s.id];
  const ok = saved?.attempt && [0, 1, 2, 3, 4].includes(saved.step) && (saved.step < 2 || [0, 1].includes(saved.branch));
  const round = ok ? saved : (state().rounds[s.id] = fresh()), path = s.paths[round.branch];
  return { kind: "story", story: s, round, path, task: round.step === 0 ? s.intro : path?.tasks[round.step - 2] };
}
function partial(id) {
  const saved = state().partial[id];
  return saved?.attempt ? saved : (state().partial[id] = fresh());
}
const mail = id => byId(signals, id) || byId(bottles, id);
const lessonOf = x => x.number ? x.number - 1 : x.chapter * 3 - 1;
// The game after this one: the chapter's next lesson, then its finale, then the next chapter.
function nextMail(x) {
  return x.number ? (x.number % 3 === 0 ? bottles[x.chapter - 1] : signals[x.number]) : signals[x.chapter * 3];
}

// The bar that shows while nobody is logged in covers the top of the screen.
const barHeight = () => document.getElementById("loginBar")?.offsetHeight || 0;
function focus(el) {
  if (!el) return;
  if (/^H\d$/.test(el.tagName)) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  const r = el.getBoundingClientRect();
  if (r.top < barHeight() || r.bottom > innerHeight) el.scrollIntoView({ block: "nearest" });
}
const wide = "page study playPage";
function page(html, css = "page study") {
  stopSound();
  main.innerHTML = `<div class="${css} lv">${html}</div>`;
}
const note = `<p class="foot">Original practice, not an official exam. The voice is synthetic, and a teacher has not checked the Danish yet. ${host.link(data.refs.VOICE.url, "About the voice")}</p>`;

// ---------- sound ----------
let audio = null, speaker = null;
const speakerLabel = { audio: icon("sound", 18) + " Listen", slow: "0.8× Slow" };
function stopSound() {
  if (audio) { audio.onended = audio.onerror = null; audio.pause(); }
  if (speaker) { speaker.innerHTML = speakerLabel[speaker.dataset.speed]; speaker.setAttribute("aria-pressed", "false"); }
  audio = speaker = null;
}
const voice = id => `<div class="row wrap lvVoice">${["audio", "slow"].map(speed =>
  `<button type="button" class="action soft compact" data-speed="${speed}" data-clip="${id}" aria-pressed="false" onclick="game.listen(this)">${speakerLabel[speed]}</button>`).join("")}
  <small role="alert" hidden>The sound did not load. Read the Danish text instead.</small></div>`;
function listen(button) {
  const again = button === speaker;
  stopSound();
  if (again) return;
  const failed = () => {
    const box = button.closest(".lvVoice");
    stopSound();
    $("[role=alert]", box).hidden = false;
    const hidden = box.parentElement.querySelector("details.lvWords");
    if (hidden) hidden.open = true;
  };
  const player = new Audio(file(data.voice[button.dataset.clip]));
  audio = player; speaker = button;
  button.setAttribute("aria-pressed", "true");
  button.innerHTML = icon("stop", 18) + " Stop";
  player.playbackRate = button.dataset.speed === "slow" ? .8 : 1;
  player.onended = stopSound; player.onerror = failed;
  player.play().catch(() => { if (audio === player) failed(); });
}

// ---------- puzzles ----------
const clock = t => [Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, "0")).join(":");
const ways = { N: ["up", "north", -3, "Nord"], W: ["left", "west", -1, "Vest"], E: ["right", "east", 1, "Øst"], S: ["down", "south", 3, "Syd"] };
const walk = (start, moves) => [...moves].reduce((cells, k) => [...cells, cells.at(-1) + ways[k][2]], [start]);
const counts = (x, value) => x.items.map((_, i) => value.filter(n => n === i).length);

function solution(x) {
  if (x.kind === "basket") return x.items.map((name, i) => x.answer[i] ? `${x.answer[i]} × ${name}` : "").filter(Boolean).join(" · ");
  if (x.kind === "clock") return clock(x.answer);
  if (x.kind === "walk") return [...x.answer].map(k => ways[k][3]).join(" → ");
  if (x.kind === "tiles") return x.answer.join(" ");
  return x.options[x.answer];
}
function prepare(x, a) {
  if (x.kind === "tiles" && a.bank?.length !== x.answer.length) {
    a.bank = shuffle(x.answer.map((_, i) => i));
    if (a.bank.every((k, i) => k === i)) a.bank.reverse();
    a.value = [];
  }
  a.value ??= { basket: [], clock: x.initial, tiles: [], walk: "", choice: -1 }[x.kind];
}
const face = t => `<svg class="lvFace" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M50 9v7" transform="rotate(${i * 30} 50 50)"/>`).join("")}
  <path class="lvHour" d="M50 51V28" transform="rotate(${t / 2} 50 50)"/><path class="lvMinute" d="M50 52V17" transform="rotate(${t * 6} 50 50)"/></svg>`;

function controls(target) {
  const x = now.task, a = now.round.attempt, v = a.value, box = $("#lvInput");
  let said = "";
  if (x.kind === "choice") {
    box.innerHTML = x.options.map((text, i) => `<button type="button" class="talkChoice" data-x="${i}" ${a.tried?.includes(i) ? "disabled" : ""}
      onclick="game.act('pick','${i}')"><b aria-hidden="true">${"ABC"[i]}</b>${da(text)}</button>`).join("");
  } else if (x.kind === "tiles") {
    const full = order => { $("#lvCheck").disabled = order.length !== x.answer.length; };
    host.words(box, { words: x.answer, bank: a.bank, order: v, changed(order) { a.value = order; $("#lvFeedback").innerHTML = ""; full(order); host.save(); if (order.length === x.answer.length) host.bring($("#lvCheck")); } });
    full(v);
  } else if (x.kind === "basket") {
    const n = counts(x, v);
    box.innerHTML = `<div class="lvTray">${x.items.map((name, i) => `<button type="button" data-x="${i}" onclick="game.act('add','${i}')" aria-label="Add ${esc(name)}. In the bag: ${n[i]}">${art(name)}<b lang="da">${esc(name)}</b></button>`).join("")}</div>
      <div class="lvBag">${icon("bag")}<div class="row wrap">${v.length ? n.map((count, i) => count ? `<span>${art(x.items[i])}<b>× ${count}</b></span>` : "").join("") : "<small>Tap to fill the bag</small>"}</div>
      ${act("Undo", "undo", "", "soft compact", v.length ? "" : "disabled")}</div>`;
    said = "In the bag: " + x.items.map((name, i) => name + " " + n[i]).join(", ");
  } else if (x.kind === "clock") {
    const dial = (text, step, unit) => `<div>${act("+", "time", step, "soft compact", `data-x="${step}" aria-label="Add ${unit}"`)}<strong>${text}</strong>${act("−", "time", -step, "soft compact", `data-x="${-step}" aria-label="Subtract ${unit}"`)}</div>`;
    const [h, m] = clock(v).split(":");
    box.innerHTML = `<div class="lvClock">${face(v)}${dial(h, 60, "one hour")}<strong>:</strong>${dial(m, 15, "15 minutes")}</div>`;
    said = clock(v);
  } else {
    const cells = walk(x.start, v), at = cells.at(-1);
    said = `Row ${Math.floor(at / 3) + 1}, column ${at % 3 + 1} · ${v ? [...v].map(k => ways[k][1]).join(" → ") : "Choose a direction"}`;
    const go = k => act(icon(ways[k][0]), "step", k, "soft compact lvGo" + k, `data-x="${k}" aria-label="Go ${ways[k][1]}"`);
    box.innerHTML = `<div class="lvWalk"><div class="lvGrid" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<span class="${i === at ? "here" : cells.includes(i) ? "used" : ""}">${i === at ? art("pip") : ""}</span>`).join("")}</div>
      <div class="lvPad">${go("N")}${go("W")}${act(icon("undo"), "undo", "", "soft compact lvGoBack", 'aria-label="Undo the last step"' + (v ? "" : " disabled"))}${go("E")}${go("S")}</div></div><small>${said}</small>`;
  }
  host.save();
  if (!target) return;
  if (said) document.getElementById("lvHeard").textContent = said;
  focus($(target + ":not(:disabled)", box) || $("#lvCheck:not(:disabled)") || $("button:not(:disabled)", box));
}

function cue(x) {
  const words = `<p class="lvCue" lang="da">${esc(x.cue)}</p>`;
  return `<div class="talkFrom"><span class="talkAvatar">${art("pip")}</span><div><small>Pip</small>
    ${state().ears ? `<details class="lvWords"><summary>Show the Danish text</summary>${words}</details>` : words}${voice(x.id)}</div></div>`;
}
// The card itself. Lessons put it on a course page, stories beside the harbour.
function card(move = true) {
  stopSound();
  const el = $("#lvQuest"), { round: r, task: x } = now, a = r.attempt, label = now.label;
  const title = text => `<h2 id="lvTitle" tabindex="-1">${esc(text)}</h2>`;
  const steps = now.kind === "story" ? meter([1, 2, 2, 3, 3][r.step] - (r.step === 4 || a.passed ? 0 : 1), 3) : "";
  if (now.kind === "story" && r.step === 1) {
    el.innerHTML = `<div class="eyebrow">${label} · 2 / 3</div>${steps}${title("Pick your story")}
      <div class="talkFrom"><span class="talkAvatar">${art("pip")}</span><div><small>Pip</small><p class="lvCue">${esc(now.story.fork)}</p></div></div>
      ${now.story.paths.map((p, i) => `<button type="button" class="item" onclick="game.act('branch','${i}')"><span>${esc(p.choice)}<small>${da(p.location)} · ${state().lit[p.id] ? "Lantern lit · play again" : "New ending"}</small></span><strong class="link">→</strong></button>`).join("")}`;
  } else if (now.kind === "story" && r.step === 4) {
    const p = now.path, other = now.story.paths[1 - r.branch], next = stories[(stories.indexOf(now.story) + 1) % 4];
    el.innerHTML = `<div class="eyebrow">${label} · ${da(p.location)}</div>${steps}<div class="lvWon">${art("lantern")}</div>${title(p.name)}<p>${esc(p.ending)}</p>
      <div class="talkNote"><b>${r.gain ? "✓ Lantern lit · +" + r.gain + " XP" : "✓ Lantern lit"}</b><p class="lvCue" lang="da">${esc(p.phrase)}</p><p>${esc(p.gloss)}</p>${voice(p.id)}
        <details><summary>Say it your way</summary><p>${esc(p.speak)}</p><details><summary>Compare with an example</summary><p lang="da">${esc(p.example)}</p></details></details></div>
      <div class="row wrap gap">${host.btn("Next: " + esc(next.label) + " →", `playOpen('${next.id}')`, "primary")}${act(esc(other.choice), "other")}${act("Play again", "replay", "", "link compact")}</div>`;
  } else {
    prepare(x, a);
    const heading = now.kind === "story" || now.kind === "encore" ? `<div class="eyebrow">${label}${now.kind === "story" ? ` · ${[1, 0, 2, 3][r.step]} / 3` : ""}</div>${steps}` : `<div class="eyebrow">${label}</div>`;
    el.innerHTML = `${heading}${title(x.title)}${cue(x)}<p><strong>${esc(x.instruction)}</strong></p>
      <div id="lvInput"></div><div id="lvFeedback" role="status"></div>
      <div class="row wrap gap" id="lvActions">${act("Hint", "hint", "", "soft compact")}${act("Show answer", "show", "", "soft compact")}${x.kind === "choice" ? "" : act("Check", "check", "", "primary", 'id="lvCheck"')}</div>
      <div id="lvAsk" data-liv-topic="${esc(x.cue + " · " + x.instruction)}"></div>`;
    if (a.passed) done();
    else {
      controls();
      if (a.hint) feedback("Hint", x.hint);
      host.ai($("#lvAsk"), () => `${x.cue}\nTask: ${x.instruction}${x.options ? "\n" + x.options.join("\n") : ""}\n${now.round.attempt.passed ? "Answer: " + solution(x) : "I have not solved it yet."}`, x.title, () => { if (!a.passed) r.helped = true; });
    }
  }
  if (move) {
    focus($("#lvTitle"));
    const top = el.getBoundingClientRect().top - barHeight();
    if (top < 0 || top > innerHeight * .6) scrollTo(0, scrollY + top - 12);
  }
  host.save();
}
const feedback = (head, text) => { $("#lvFeedback").innerHTML = `<div class="talkNote"><b>${head}</b><br>${esc(text)}</div>`; };

function done() {
  const { round: r, task: x, item } = now, a = r.attempt, kind = now.kind;
  const entry = item && (item.number ? state().signals[item.id] : null);
  $("#lvInput").innerHTML = `<div class="talkMine" lang="da">${esc(solution(x))}</div>`;
  $("#lvFeedback").innerHTML = `<div class="talkNote"><b>${a.shown ? "Model reply" : a.gain ? "✓ Correct · +" + a.gain + " XP" : "✓ Correct"}</b><p>${esc(x.why)}</p>
    ${entry ? `<small>Comes back for review ${when(entry.due)}.</small>` : now.message ? `<small>${esc(now.message)}</small>` : ""}</div>`;
  const buttons = [];
  if (kind === "story") buttons.push(act(["Choose a path", "", "Continue", "Light the lantern"][r.step] + " →", "advance", "", "primary"));
  else {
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
    if (kind === "lesson" && !item.number)
      $("#lvFeedback").insertAdjacentHTML("beforeend", `<details class="talkNote" ${host.draft("reply-" + item.id) ? "open" : ""}><summary>Make it your own</summary><p>${esc(item.turn)}</p>${writing("reply-" + item.id)}
        <details><summary>Compare with an example</summary><p lang="da">${esc(item.model)}</p>${voice(item.id + "a")}</details></details>`);
    if (kind === "lesson") buttons.push(act("Play again", "again", "", "link compact"));
  }
  $("#lvActions").innerHTML = buttons.join("");
}

function check(showing = false) {
  const { round: r, task: x, kind, item } = now, a = r.attempt, v = a.value;
  if (a.passed) return;
  let ok = v === x.answer, tip = x.hint;
  if (x.kind === "tiles") {
    const words = v.map(i => x.answer[i]), wrong = x.answer.findIndex((w, i) => words[i] !== w);
    ok = wrong < 0;
    if (!ok) tip = wrong ? `The first ${wrong > 1 ? wrong + " pieces are" : "piece is"} right. Next comes “${x.answer[wrong]}”.` : `Start with “${x.answer[0]}”.`;
  } else if (x.kind === "basket") {
    const n = counts(x, v), wrong = n.findIndex((count, i) => count !== x.answer[i]);
    ok = wrong < 0;
    if (!ok) tip = n[wrong] < x.answer[wrong] ? `Add more: ${x.items[wrong]}.` : `There is too much: ${x.items[wrong]}. Undo to take it out.`;
  } else if (x.kind === "clock") tip = `That is too ${v < x.answer ? "early" : "late"}. ${x.hint}`;
  else if (x.kind === "walk") {
    const wrong = [...x.answer].findIndex((k, i) => v[i] !== k);
    tip = wrong < 0 ? "You went a little too far. Undo a step." : `Look at step ${wrong + 1}. ${x.hint}`;
  }
  if (!showing) host.mark(x.id, ok);
  if (!ok || showing) r.helped = true;
  if (!ok && !showing) {
    if (x.kind === "choice") { (a.tried ??= []).push(v); a.value = -1; controls("button"); }
    feedback("Try again", tip);
    host.save();
    return;
  }
  const before = host.xp(), p = state();
  a.passed = true; a.shown = showing;
  if (showing) r.shown = true; else host.studied(x.id);
  if (kind !== "story") delete p.partial[x.id];
  if (kind === "lesson" && item.number) {
    const old = p.signals[item.id];
    p.signals[item.id] = credit(!old || r.helped || isDue(old) ? schedule(old, r.helped) : { ...old }, old, showing);
  } else if (kind === "lesson") p.bottles[item.id] = credit({ helped: r.helped }, p.bottles[item.id], showing);
  else if (kind === "encore") {
    const old = p.lit[now.path.id];
    if (isDue(old)) {
      p.lit[now.path.id] = credit(schedule(old, r.helped), old, showing);
      now.message = r.helped ? "Good practice. Try it without help another day." : `Remembered on another day. Comes back ${when(p.lit[now.path.id].due)}.`;
    } else now.message = "A free rehearsal. It does not move the review date.";
  }
  a.gain = host.xp() - before;
  host.save(); host.refresh();
  $("#lvFeedback").innerHTML = ""; $("#lvAsk").innerHTML = "";
  done();
  focus($("#lvActions .primary"));
}

// ---------- screens ----------
const places = { bakery: [76, 54], ferry: [29, 55], garden: [14, 31], radio: [54, 28] };
function harbour(move) {
  const lit = state().lit, n = paths.filter(p => lit[p.id]).length, s = byId(stories, state().at) || stories[0];
  page(`${host.head("Lillevig harbour", "harbour")}${host.offer()}
    <div class="lvWorld"><section class="panel adventure" aria-label="Choose a place in the harbour"><div class="map lvMap" style="--dusk:${n / 8}">
      ${stories.map((z, i) => {
        const count = z.paths.filter(p => lit[p.id]).length, [x, y] = places[z.id];
        return `<button type="button" class="pin ${count === 2 ? "gold" : ""}" style="left:${x}%;--y:${y}%" aria-pressed="${z === s}" aria-label="${z.label}, ${z.level}, ${count} of 2 lanterns" onclick="playOpen('${z.id}')"><span>${i + 1}</span><em>${z.label}${count ? " " + "●".repeat(count) : ""}</em></button>`;
      }).join("")}</div>
      <div class="lvString"><div><strong>${n === 8 ? "The harbour is glowing" : n ? `${n} of 8 lanterns lit` : "Light up the harbour"}</strong><small>${n ? "They stay lit if you take a break." : "Each place has a story with two endings."}</small></div><div aria-hidden="true">${paths.map(p => art("lantern", lit[p.id] ? "" : "off")).join("")}</div></div></section>
    <section class="panel body talkStage" id="lvQuest" aria-labelledby="lvTitle"></section></div>${note}`, wide);
  now = { ...story(), label: `${s.label} · ${s.level}` };
  card(move);
}
function lessonGame(x) {
  const saved = x.number ? null : state().bottles[x.id];
  // A finale that was already solved opens on its reply, so the learner's own text is at hand.
  now = { kind: "lesson", item: x, task: x.task, due: isDue(state().signals[x.id]), label: x.number ? "Lesson game · " + esc(x.skill) : "Chapter finale",
    round: saved && !state().partial[x.id] ? { helped: saved.helped, attempt: { passed: true, shown: saved.shown } } : partial(x.id) };
  page(`${x.number ? host.lessonHead(x.number - 1) : host.chapterHead(x.chapter - 1)}<section class="panel body talkStage" id="lvQuest" aria-labelledby="lvTitle"></section>${note}`);
  card(false);
  focus($("h1"));
}
function encore(path) {
  const s = storyOf(path);
  state().at = s.id;
  now = { kind: "encore", path, task: path.echo, due: isDue(state().lit[path.id]), round: partial(path.echo.id), label: `Encore · ${esc(path.name)}` };
  page(`${host.head("A new situation", "lanterns")}<section class="panel body talkStage" id="lvQuest" aria-labelledby="lvTitle"></section>${note}`, wide);
  card(false);
  focus($("h1"));
}
const writing = key => `<textarea lang="da" rows="4" maxlength="16000" aria-label="Write in Danish" placeholder="Skriv på dansk…" oninput="game.write('${key}',this.value)">${esc(host.draft(key))}</textarea><small>Draft saved only on this device. No grade.</small>`;
function rolePlay(x) {
  const t = x.twist;
  page(`${host.lessonHead(x.number - 1)}<section class="panel body talkStage"><div class="eyebrow">Role-play · ${esc(x.skill)}</div><h2>${esc(t.title)}</h2>
    <div class="talkFrom"><span class="talkAvatar">${art("pip")}</span><div><small>Your turn</small><p class="lvCue">${esc(t.brief)}</p></div></div>
    <p>Say it out loud, or write it here.</p>${writing("twist-" + x.id)}
    <details class="gap"><summary>Compare with an example</summary><p class="lvCue" lang="da">${esc(t.model)}</p>${voice(x.id + "a")}<p>Other words can work too. Change one detail and try again.</p></details>
    <div class="row wrap gap">${state().signals[x.id] ? host.btn("Lesson activities", `learn(${x.number - 1})`, "primary") : host.btn("Play lesson game", `playOpen('${x.id}')`, "primary")}${act("Role-play from another lesson", "deal", x.id)}</div></section>${note}`);
  focus($("h1"));
}
function lanterns() {
  const lit = state().lit, earned = paths.filter(p => lit[p.id]), due = earned.filter(p => isDue(lit[p.id]));
  page(`${host.head("Lanterns", "lanterns")}<p>Each story ending lights a lantern and leaves you a phrase. Come back another day and use the phrase in a new situation.</p>
    <section class="panel body"><div class="eyebrow">${earned.length} / 8 lit · ${due.length} ready today</div>${meter(earned.length, 8)}
    <div class="lanternList">${paths.map(p => {
      const entry = lit[p.id], s = storyOf(p);
      return `<button type="button" class="item" onclick="playOpen('${entry ? "encore/" + p.id : s.id}')"><span class="row">${art("lantern", entry ? "lvLamp" : "lvLamp off")}<span>${entry ? da(p.phrase) : esc(p.choice)}<small>${s.label} · ${entry ? esc(p.gloss.replace(/\.$/, "")) + " · " + (isDue(entry) ? "ready today" : "comes back " + when(entry.due)) : "not lit yet"}</small></span></span><strong class="link">${entry ? "Encore →" : "Play →"}</strong></button>`;
    }).join("")}</div></section>${note}`, wide);
  focus($("h1"));
}
let match = null;
function pairs(target) {
  const m = match, finished = m.done.length === 4;
  const tile = (side, i) => {
    const p = m[side][i], key = side + p.id, paired = m.done.includes(p.id);
    return `<button type="button" class="talkChoice" data-x="${key}" aria-pressed="${m.chosen === key}" ${paired ? "disabled" : ""} onclick="game.act('pair','${key}')">${side === "a" ? da(p.phrase) : `<span>${esc(p.gloss)}</span>`}</button>`;
  };
  page(`${host.head("Quick pairs", "pairs")}<section class="panel body"><div class="eyebrow">${m.done.length} / 4 paired</div>${meter(m.done.length, 4)}
    <p role="status">${esc(m.info)}</p><div class="lvPairs">${m.a.map((_, i) => tile("a", i) + tile("b", i)).join("")}</div>
    ${finished ? `<div class="row wrap gap">${act("New mix", "mix", "", "primary")}${host.btn("Harbour", "playOpen()")}</div>` : ""}</section>${note}`, wide);
  focus(target ? $(`[data-x="${target}"]:not(:disabled)`) || $(".lvPairs button:not(:disabled)") || $(".primary") : $("h1"));
}
function newPairs() {
  const four = shuffle(paths).slice(0, 4);
  match = { a: four, b: shuffle(four), done: [], chosen: "", info: "Pick a phrase, then its meaning. Start on either side." };
  pairs();
}
function pair(key) {
  const m = match, first = m.chosen;
  if (!first || first[0] === key[0]) { m.chosen = first === key ? "" : key; m.info = m.chosen ? "Now pick from the other side." : "Pick a phrase or a meaning."; }
  else {
    m.chosen = "";
    if (first.slice(1) === key.slice(1)) {
      m.done.push(key.slice(1)); m.info = "✓ A match. Say the Danish phrase out loud.";
      if (m.done.length === 4) { state().pairs++; host.studied("pairs"); host.save(); m.info = "✓ All four. Change one word in a phrase to make it yours."; }
    } else m.info = "Not a pair. Look for a shared clue, like a place or a request.";
  }
  pairs(key);
}

// ---------- what a press does ----------
const say = text => feedback("Hmm", text);
const actions = {
  branch(i) { now.round.branch = +i; now.round.step = 2; now.round.attempt = {}; restart(); },
  other() { const r = now.round; Object.assign(r, { branch: 1 - r.branch, step: 2, helped: false, shown: false, attempt: {} }); restart(); },
  replay() { state().rounds[now.story.id] = fresh(); restart(); },
  again() { delete state().partial[now.task.id]; now.round = partial(now.task.id); card(); },
  advance() {
    const r = now.round;
    if (!r.attempt.passed) return;
    r.step++; r.attempt = {};
    if (r.step !== 4) return restart();
    const before = host.xp(), lit = state().lit, old = lit[now.path.id];
    lit[now.path.id] = credit(old ? { ...old } : schedule(null, r.helped), old, !!r.shown);
    r.gain = host.xp() - before;
    host.studied(now.path.id); host.save(); host.refresh(); harbour(true);
  },
  pick(i) { now.round.attempt.value = +i; check(); },
  add(i) { const v = now.round.attempt.value; if (v.length >= 6) return say("The bag is full. Undo to take something out."); v.push(+i); changed(`[data-x="${i}"]`); },
  undo() { const a = now.round.attempt; a.value = a.value.slice(0, -1); changed(now.task.kind === "basket" ? ".lvBag button" : ".lvGoBack"); },
  time(n) { const a = now.round.attempt; a.value = 720 + ((a.value + +n) % 720 + 720) % 720; changed(`[data-x="${n}"]`); },
  step(k) {
    const a = now.round.attempt, at = walk(now.task.start, a.value).at(-1), to = at + ways[k][2];
    if (to < 0 || to > 8 || (k === "W" && at % 3 === 0) || (k === "E" && at % 3 === 2)) return say("That is the water’s edge. Try another direction.");
    if (a.value.length >= 6) return say("That is a long walk. Undo a step to turn back.");
    a.value += k; changed(`[data-x="${k}"]`);
  },
  hint() { now.round.helped = true; now.round.attempt.hint = true; feedback("Hint", now.task.hint); host.save(); },
  show() { check(true); },
  check() { check(); },
  deal(id) { const level = byId(signals, id).level; host.open("twist/" + shuffle(signals.filter(x => x.level === level && x.id !== id))[0].id); },
  pair, mix: newPairs
};
function restart() { now = { ...story(), label: now.label }; card(); }
function changed(target) { $("#lvFeedback").innerHTML = ""; controls(target); }

document.addEventListener("visibilitychange", () => { if (document.hidden) stopSound(); });
addEventListener("pagehide", stopSound);

return {
  // `place` is the part of the address after #lillevig/.
  open(place) {
    const [name, id] = place.split("/"), x = mail(name);
    now = null;
    if (x) return lessonGame(x);
    if (name === "twist" && byId(signals, id)) return rolePlay(byId(signals, id));
    if (name === "encore" && state().lit[id] && byId(paths, id)) return encore(byId(paths, id));
    if (name === "lanterns" || name === "encore") return lanterns();
    if (name === "pairs") return newPairs();
    const s = byId(stories, name);
    if (s) state().at = s.id;
    harbour(!!s);
  },
  redraw() { if (now) card(false); },
  stop: stopSound, listen,
  write(key, text) { host.draft(key, text); },
  act(name, arg) { actions[name](arg); },
  // For Liv's log: what the puzzle asked and expected.
  puzzle(id) {
    const x = [...signals, ...bottles].map(m => m.task).concat(stories.flatMap(s => [s.intro, ...s.paths.flatMap(p => [...p.tasks, p.echo])])).find(t => t.id === id);
    return x && { prompt: x.cue, key: solution(x) };
  }
};
}
