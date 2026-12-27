// The rhythm trainer (#practice/rhythm): read a rhythm on a one-line staff and tap it in time, or
// hear it with the notes hidden and tap it back. Ten levels follow the course, from the quarter
// and half notes of Module 1 to the rumba of Module 9 and the tangos of Module 11. A round is four
// phrases of two bars, each after a bar of counting in. Every tap is graded as it lands, against
// the note it was meant for, once a steady delay (a slow loudspeaker, Bluetooth headphones, the
// hand's own habit) is taken away. A level's best score is the record rhythm.<read|echo>.L<n>, and
// 70% passes it: 85% earns a second star and 95% a third.
import { click, context, pluck, pulse, strum } from "./audio.js";
import { chordIndex, chordMidis } from "./chords.js";
import { symbols } from "./notation-symbols.js";
import { escapeHtml, keepAwake, spaceFor, tempoWord, toolSettings } from "./tool-kit.js";

const PHRASES = 4, BARS = 2;
export const passMark = 70;
const starMarks = [70, 85, 95];
export const starsFor = percent => starMarks.filter(mark => percent >= mark).length;
const POINTS = { perfect: 1, good: .8, early: .4, late: .4, miss: 0 };
const EXTRA_COST = .25;
const TAP_MIDI = 59, CALL_MIDI = 64;   // a tap sounds the open B string; the phrase to echo, the open E
const GRADES = ["is-perfect", "is-good", "is-early", "is-late", "is-miss"];
const WORDS = { perfect: "Perfect", good: "Good", early: "Early", late: "Late", miss: "Miss" };

// ---------------------------------------------------------------- the levels

// Each level: the bars a phrase is drawn from, by beats in the bar (a token is a length, w h q or
// e, then . for a dot and r for a rest; a bar listed twice turns up twice as often), the tempo
// [lowest, to start, highest], the band's chords by beats in the bar (the last one ends the
// round), and what every phrase must show.
const band4 = ["C", "Am", "Dm", "G7", "C"], band3 = ["Am", "Dm", "E7", "Am", "Am"], flamenco = ["Am", "G", "F", "E"];
const syncopated = ph => ph.notes.some(ev => ev.beats >= 1 && ev.at % 1);
export const levels = [
  {
    title: "Quarters and halves", short: "Quarters", module: "M01", tempo: [40, 60, 120], band: { 4: band4 },
    bars: { 4: ["q q q q", "q q h", "h q q", "h h", "q h q", "q q h"] },
    must: ph => ph.notes.some(ev => ev.dur === "h"),
    about: "A quarter note lasts one beat; a half note, drawn hollow, lasts two. Tap once for every note, and keep counting “1 2 3 4” through the long ones."
  },
  {
    title: "Rests and whole notes", short: "Rests", module: "M01", tempo: [40, 60, 120], band: { 4: band4 },
    bars: { 4: ["q q q qr", "q qr q q", "h qr q", "q qr h", "w", "h h", "q q hr", "q q q q"] },
    must: ph => ph.evs.some(ev => ev.rest || ev.dur === "w"),
    about: "A rest is a beat you count and do not play. A whole note fills the bar: one tap, then count to four."
  },
  {
    title: "Eighth notes", short: "Eighths", module: "M05", tempo: [40, 60, 110], band: { 4: band4 },
    bars: { 4: ["e e e e q q", "q q e e q", "e e q e e q", "q e e h", "e e e e h", "h e e q", "q e e q q", "e e e e e e q"] },
    must: ph => ph.notes.some(ev => ev.dur === "e"),
    about: "Two eighth notes share one beat, joined by a beam. Count “1 and 2 and”: the numbers fall on the beat, the “and” halfway to the next."
  },
  {
    title: "Eighths and rests", short: "Eighth rests", module: "M05", tempo: [40, 60, 110], band: { 4: band4 },
    bars: { 4: ["e e qr e e q", "q er e q q", "e e e e qr q", "q qr e e q", "er e q h", "e e q er e q", "q q er e q", "e e h qr"] },
    must: ph => ph.evs.some(ev => ev.rest && ev.dur === "e"),
    about: "An eighth rest leaves the beat silent, so the note after it comes on the “and”. Say every number out loud and tap only the “and”."
  },
  {
    title: "Dotted quarter and eighth", short: "Dotted", module: "M06", tempo: [40, 60, 110], band: { 4: band4 },
    bars: { 4: ["q. e q q", "q. e h", "q q. e q", "h q. e", "q. e q. e", "q. e e e q", "q q q q", "h. q"] },
    must: ph => ph.notes.some(ev => ev.dur === "q" && ev.dot),
    about: "A dot adds half the length again: a dotted quarter lasts a beat and a half. Hold it through the next beat, then tap the eighth on that beat’s “and”."
  },
  {
    title: "Three beats in a bar", short: "In three", module: "M06", tempo: [40, 72, 140], band: { 3: band3 },
    bars: { 3: ["q q q", "h q", "q h", "h.", "q. e q", "e e q q", "q e e q", "q qr q", "e e e e q", "h e e"] },
    must: ph => ph.notes.length >= 4,
    about: "Three-four time: three beats in a bar, the first a little stronger, like a waltz or a minuet. A dotted half note fills the bar."
  },
  {
    title: "Rumba", short: "Rumba", module: "M09", tempo: [50, 60, 104], band: { 4: flamenco.concat("Am") },
    bars: { 4: ["q e e q e e", "q e e q e e", "q. q. q", "q. q. q", "q. q. e e", "q e e qr e e", "e e e e q e e", "q e e h"] },
    must: ph => /q e e q e e|q\. q\./.test(ph.src),
    about: "Module 9’s groove: 1, 2 and, 3, 4 and. The rumba’s other pattern splits the bar’s eight eighths into 3 + 3 + 2: tap on 1, on the “and” of 2, and on 4."
  },
  {
    title: "Off the beat", short: "Off-beat", module: "M11", tempo: [40, 60, 110], band: { 4: ["Am", "Dm", "G7", "C", "Am"] },
    bars: { 4: ["e q e q q", "q e q e q", "e q e h", "q e q q e", "er e q er e q", "q q e q e", "e q q q e", "e e q e q e"] },
    must: ph => syncopated(ph) || ph.evs.some(ev => ev.rest && ev.dur === "e"),
    about: "Syncopation: a note starts on an “and” and carries over the next beat. Keep the eighths going in your head so the beat stays put."
  },
  {
    title: "Tangos", short: "Tangos", module: "M11", tempo: [72, 96, 140], band: { 4: flamenco.concat("E") }, restStart: true,
    bars: { 4: ["qr q q q", "qr q q q", "qr e e q q", "qr q e e q", "qr q q e e", "q q q q", "er e er e er e er e", "qr e e e e q"] },
    must: ph => ph.bars.some(bar => bar[0].rest),
    about: "Tangos counts four and leaves the one silent: the palmas answer on 2, 3 and 4. Feel the silent one as the start of the bar. Contratiempo claps only the “and”."
  },
  {
    title: "Review of everything", short: "Review", module: "M12", tempo: [50, 72, 140], band: { 4: band4, 3: band3 },
    bars: { 4: [], 3: [] },
    must: ph => ph.notes.length >= 5,
    about: "Rhythms from all the other levels, in four and in three, a little quicker. Pass it and you can read every rhythm in the course."
  }
];
const review = levels[levels.length - 1];
review.bars[4] = [...new Set(levels.slice(1, -1).flatMap(level => level.bars[4] ?? []))];
review.bars[3] = levels[5].bars[3];
const meters = level => Object.keys(level.bars).map(Number).filter(meter => level.bars[meter].length);

// ---------------------------------------------------------------- phrases

const LENGTH = { w: 4, h: 2, q: 1, e: .5 };
const NAMES = { w: "whole", h: "half", q: "quarter", e: "eighth" };

function parseBar(source) {
  return source.trim().split(/\s+/).map(token => {
    const match = /^([whqe])(\.?)(r?)$/.exec(token);
    if (!match) throw new Error(`Unknown rhythm “${token}”`);
    const [, dur, dot, rest] = match;
    return { dur, dot: Boolean(dot), rest: Boolean(rest), beats: LENGTH[dur] * (dot ? 1.5 : 1) };
  });
}

// A phrase: { meter, bars, evs, notes, src }. Each event: { dur, dot, rest, beats, bar, at (beats
// into its bar), start (beats into the phrase), i, beam (the eighth notes of one beat, drawn under
// one beam) }. Throws when a bar does not fill the meter.
export function makePhrase(sources, meter) {
  const evs = [];
  const bars = sources.map((source, bar) => {
    let at = 0;
    const list = parseBar(source).map(ev => {
      const item = { ...ev, bar, at, start: bar * meter + at, i: evs.length };
      evs.push(item);
      at += ev.beats;
      return item;
    });
    if (Math.abs(at - meter) > 1e-6) throw new Error(`“${source}” lasts ${at} beats, not ${meter}`);
    return list;
  });
  let group = [];
  const close = () => { if (group.length > 1) for (const ev of group) ev.beam = group; group = []; };
  for (const ev of evs) {
    if (ev.dur !== "e" || ev.rest) { close(); continue; }
    if (group.length && (group[0].bar !== ev.bar || Math.floor(group[0].at) !== Math.floor(ev.at))) close();
    group.push(ev);
  }
  close();
  return { meter, bars, evs, notes: evs.filter(ev => !ev.rest), src: sources.join(" | ") };
}

const pick = list => list[Math.floor(Math.random() * list.length)];

// A fresh phrase for the level, different from the one before it.
export function phraseFor(level, meter, last = "") {
  const pool = level.bars[meter];
  for (let attempt = 0; attempt < 80; attempt++) {
    const phrase = makePhrase(Array.from({ length: BARS }, () => pick(pool)), meter);
    if (phrase.src === last || phrase.notes.length < 3) continue;
    if (!level.restStart && phrase.evs[0].rest) continue;
    if (level.must && !level.must(phrase)) continue;
    return phrase;
  }
  return makePhrase(Array.from({ length: BARS }, () => pool[0]), meter);
}

// How the note is counted: the beat's number, or “&” halfway; a rest's count is in brackets.
function countOf(ev) {
  const beat = Math.floor(ev.at + 1e-6), word = ev.at - beat > .25 ? "&" : String(beat + 1);
  return ev.rest ? `(${word})` : word;
}

// The rhythm in words, for screen readers.
export function describe(phrase) {
  const bars = phrase.bars.map((bar, index) => {
    const parts = [];
    for (let i = 0; i < bar.length; i++) {
      const ev = bar[i];
      if (ev.beam?.[0] === ev) {
        parts.push(`${ev.beam.length === 2 ? "two" : ev.beam.length} eighth notes`);
        i += ev.beam.length - 1;
      } else parts.push(`${ev.dot ? "dotted " : ""}${NAMES[ev.dur]} ${ev.rest ? "rest" : "note"}`);
    }
    return `Bar ${index + 1}: ${parts.join(", ")}.`;
  });
  return `A rhythm in ${phrase.meter}/4. ${bars.join(" ")}`;
}

// ---------------------------------------------------------------- the staff

// One staff line, stems up, in rows of ROW units; a phone shows one bar to a row. Notes stand
// where their beat falls, so the playhead passes through each one as it sounds.
const LINE = 62, STEM = 26, ROW = 104, UNIT = 54, PAD = 18, STEM_X = 5.6;
const barWidth = meter => meter * UNIT + 22;
const f = n => Math.round(n * 10) / 10;

export function geometry(phrase, rows = 1) {
  const perRow = Math.ceil(BARS / rows), lead = row => row ? 32 : 58;
  const total = lead(0) + perRow * barWidth(phrase.meter) + 8;
  const span = row => (total - 8 - lead(row)) / Math.min(perRow, BARS - row * perRow);
  const barAt = bar => {
    const row = Math.floor(bar / perRow);
    return { row, x: lead(row) + (bar % perRow) * span(row), w: span(row) };
  };
  const beatAt = beat => {
    const bar = Math.max(0, Math.min(BARS - 1, Math.floor(beat / phrase.meter + 1e-9)));
    const { row, x, w } = barAt(bar);
    return { row, x: x + PAD + (beat - bar * phrase.meter) * (w - PAD - 4) / phrase.meter };
  };
  return { rows, perRow, total, height: rows * ROW, barAt, beatAt };
}

function glyph(name, x, top, height) {
  const [path, [xmin, ymin, , ymax]] = symbols[name];
  const scale = height / (ymax - ymin);
  return `<path d="${path}" transform="translate(${f(x - xmin * scale)} ${f(top + ymax * scale)}) scale(${scale.toFixed(4)} ${(-scale).toFixed(4)})" fill="currentColor"/>`;
}

function noteGlyph(ev, x, top) {
  const y = top + LINE, hollow = ev.dur === "h" || ev.dur === "w";
  const [rx, ry] = ev.dur === "w" ? [7.8, 5.1] : [6.4, 4.6];
  let out = `<ellipse class="rhy-notehead${hollow ? " is-hollow" : ""}" cx="${f(x)}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(-20 ${f(x)} ${y})"/>`;
  if (ev.dur !== "w") out += `<path class="rhy-stem" d="M${f(x + STEM_X)} ${y - 1.6}V${top + STEM}"/>`;
  if (ev.dur === "e" && !ev.beam) out += `<path class="rhy-flag" d="M${f(x + STEM_X - .75)} ${top + STEM}c.4 4.6 3.6 7.2 6.4 9.6c2.8 2.4 4.6 5.6 3 10.8c2.8-6.2.2-10.2-3.6-13c-2.8-2.1-5-3.8-5.8-7.4z"/>`;
  if (ev.dot) out += `<circle class="rhy-dot" cx="${f(x + 13.5)}" cy="${y - 4.8}" r="2.1"/>`;
  return out;
}

function restGlyph(ev, x, top) {
  const y = top + LINE;
  if (ev.dur === "q") return glyph("rest", x - 5.1, y - 15, 30);
  if (ev.dur === "e") return `<circle class="rhy-dotrest" cx="${f(x - 2.4)}" cy="${y - 6}" r="2.7"/><path class="rhy-eighthrest" d="M${f(x - 3.6)} ${y - 3.4}C${f(x - .4)} ${y - 2.2} ${f(x + 2.6)} ${y - 4.4} ${f(x + 4.2)} ${y - 8}L${f(x - .6)} ${y + 9}"/>`;
  // A half rest sits on the line, a whole rest hangs below it.
  return `<rect class="rhy-block" x="${f(x - 6.5)}" y="${ev.dur === "h" ? y - 5.5 : y}" width="13" height="5.5"/>`;
}

// The staff as an SVG. from and spb, during a round: the audio-clock time of the phrase's first
// beat and the seconds in a beat (the tests read them to tap in time).
export function staffSvg(phrase, { rows = 1, counts = true, from = null, spb = null } = {}) {
  const geo = geometry(phrase, rows);
  let out = "";
  for (let row = 0; row < rows; row++) {
    const top = row * ROW, right = geo.total - 8;
    out += `<path class="rhy-line" d="M6 ${top + LINE}H${f(right)}"/><path class="rhy-clef" d="M13 ${top + 50}h3.8v24H13zM20.6 ${top + 50}h3.8v24h-3.8z"/>`;
    if (!row) out += `<text class="rhy-meter" x="43" y="${top + 59}">${phrase.meter}</text><text class="rhy-meter" x="43" y="${top + 84}">4</text>`;
  }
  for (let bar = 0; bar < BARS; bar++) {
    const { row, x, w } = geo.barAt(bar), right = x + w, top = row * ROW;
    out += bar === BARS - 1
      ? `<path class="rhy-bar" d="M${f(right - 6.5)} ${top + 46}V${top + 78}"/><path class="rhy-bar rhy-bar--end" d="M${f(right - 1.6)} ${top + 46}V${top + 78}"/>`
      : `<path class="rhy-bar" d="M${f(right)} ${top + 46}V${top + 78}"/>`;
  }
  for (const ev of phrase.evs) {
    const { row, x } = geo.beatAt(ev.start), top = row * ROW;
    out += `<g class="rhy-ev${ev.rest ? " is-rest" : ""}" data-ev="${ev.i}" data-beat="${ev.start}"${ev.rest ? ' data-rest=""' : ""} style="--i:${ev.i}">${ev.rest ? restGlyph(ev, x, top) : noteGlyph(ev, x, top)}${counts ? `<text class="rhy-say" x="${f(x)}" y="${top + 99}">${countOf(ev)}</text>` : ""}</g>`;
  }
  for (const ev of phrase.evs) {
    if (ev.beam?.[0] !== ev) continue;
    const a = geo.beatAt(ev.start), b = geo.beatAt(ev.beam[ev.beam.length - 1].start), y = a.row * ROW + STEM;
    out += `<path class="rhy-beam" style="--i:${ev.i}" d="M${f(a.x + STEM_X - .75)} ${y}H${f(b.x + STEM_X + .75)}V${y + 5.4}H${f(a.x + STEM_X - .75)}Z"/>`;
  }
  out += `<g class="rhy-marks"></g><g class="rhy-playhead" transform="translate(0 0)"><rect x="-1.5" y="16" width="3" height="72" rx="1.5"/><circle cy="14" r="4.2"/></g>`;
  const timing = from === null ? "" : ` data-from="${from.toFixed(4)}" data-spb="${spb.toFixed(5)}"`;
  return `<svg class="rhy-svg" viewBox="0 0 ${f(geo.total)} ${geo.height}" role="img" aria-label="${escapeHtml(describe(phrase))}" data-rows="${rows}"${timing}>${out}</svg>`;
}

// ---------------------------------------------------------------- timing helpers

// The audio clock's time of what reaches the ears at a moment on the page's clock (milliseconds).
function heard(ctx, at = performance.now()) {
  const stamp = ctx.getOutputTimestamp?.();
  if (stamp && stamp.contextTime > 0 && stamp.performanceTime > 0) return stamp.contextTime + (at - stamp.performanceTime) / 1000;
  return ctx.currentTime - (performance.now() - at) / 1000 - (ctx.outputLatency || 0) - (ctx.baseLatency || 0);
}
// When a tap happened, from its event (falling back to now).
function stampOf(event) {
  const now = performance.now(), t = event?.timeStamp;
  return Number.isFinite(t) && t > now - 1000 && t <= now + 5 ? t : now;
}
const median = list => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
};
const clampLag = value => Math.max(-.05, Math.min(.25, value));

export function tally(onsets, extras = 0) {
  const count = { perfect: 0, good: 0, early: 0, late: 0, miss: 0 };
  let points = 0;
  for (const onset of onsets) {
    const grade = onset.grade ?? "miss";
    count[grade]++;
    points += POINTS[grade];
  }
  const notes = onsets.length;
  const percent = notes ? Math.max(0, Math.min(100, Math.round(100 * (points - EXTRA_COST * extras) / notes))) : 0;
  return { ...count, extras, notes, percent, hits: notes - count.miss };
}

const starSvg = on => `<svg class="${on ? "is-on" : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.4l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>`;
const starsRow = (n, label = true) => `<span class="rhy-stars"${label ? ` role="img" aria-label="${n} of 3 stars"` : ' aria-hidden="true"'}>${[0, 1, 2].map(i => starSvg(i < n)).join("")}</span>`;
const starWords = ["No stars", "One star", "Two stars", "Three stars"];
const moduleNumber = id => Number(id.slice(1));

// ---------------------------------------------------------------- the tool

export function mountRhythm(root, api) {
  if (!root) return () => {};
  const saved = toolSettings("rhythm", { level: 0, mode: "read", tempos: {}, click: true, guide: false, taps: true, band: true, counts: true, lag: 0 });
  const s = saved.value;
  if (!["read", "echo"].includes(s.mode)) s.mode = "read";
  const best = (mode, n) => Math.max(0, Number(api.best?.(`rhythm.${mode}.L${n}`)) || 0);
  const suggested = mode => {
    for (let n = 1; n <= levels.length; n++) if (best(mode, n) < passMark) return n;
    return levels.length;
  };
  // #practice/rhythm/<n>, from a lesson: open on that level (and tidy the address).
  const asked = /^#practice\/rhythm\/(\d{1,2})$/.exec(location.hash)?.[1];
  if (asked && Number(asked) >= 1 && Number(asked) <= levels.length) {
    s.level = Number(asked);
    saved.save();
    try { history.replaceState(history.state, "", "#practice/rhythm"); } catch { /* the address stays */ }
  }
  if (!Number.isInteger(s.level) || s.level < 1 || s.level > levels.length) s.level = suggested(s.mode);
  const level = () => levels[s.level - 1];
  const tempo = () => {
    const [low, start, high] = level().tempo;
    return Math.max(low, Math.min(high, Math.round(Number(s.tempos[s.level]) || start)));
  };

  let run = null;      // the round (or the example) being played
  let result = null;   // the last round, shown until another level or mode is chosen
  let rows = 1;
  const previews = new Map();
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  const ref = name => root.querySelector(`[data-ref="${name}"]`);
  const announce = text => { try { api.announce?.(text); } catch { /* nothing to tell */ } };

  const preview = () => {
    const key = s.level;
    if (!previews.has(key)) previews.set(key, phraseFor(level(), meters(level())[0]));
    return previews.get(key);
  };
  const rowsFor = () => ((root.clientWidth || 640) < 560 ? 2 : 1);

  // ---- drawing

  function levelButton(item, n) {
    const score = best(s.mode, n), stars = starsFor(score), next = n === suggested(s.mode) && score < passMark;
    // Named by what it shows (“Level 1 Quarters”), then the rest for screen readers.
    const more = `, Module ${moduleNumber(item.module)}: ${score ? `best ${score}%, ${starWords[stars].toLowerCase()}` : "not played yet"}${next ? ", next to pass" : ""}`;
    return `<li class="${stars ? "is-passed" : ""}${next ? " is-next" : ""}"><button type="button" class="rhy-level" data-level="${n}" aria-pressed="${n === s.level}"${run ? " disabled" : ""}>
      <span class="sr-only">Level </span><span class="rhy-level-n">${n}</span> ${starsRow(stars, false)} <small>${escapeHtml(item.short)}</small><span class="sr-only">${escapeHtml(more)}</span></button></li>`;
  }

  function aboutHTML() {
    const item = level(), n = s.level, score = best(s.mode, n);
    const [low, , high] = item.tempo;
    return `<p class="rhy-about-head"><strong>Level ${n} of ${levels.length}: ${escapeHtml(item.title)}</strong> <a href="#module/${item.module}">Module ${moduleNumber(item.module)}</a></p>
      <p>${escapeHtml(item.about)}</p>
      <p class="meta">${score ? `Best ${s.mode === "echo" ? "echo" : "round"}: ${score}%. ` : ""}${passMark}% passes, ${starMarks[1]}% earns two stars and ${starMarks[2]}% three. Tempo ${low}–${high} bpm.</p>`;
  }

  function hudHTML(meter) {
    const scores = run?.scores ?? result?.scores ?? [];
    return `<div class="rhy-hud">
        <ol class="rhy-pips" aria-label="Phrases">${Array.from({ length: PHRASES }, (_, k) => pipHTML(k, scores[k])).join("")}</ol>
        <p class="rhy-combo"><b data-ref="combo">${run ? run.combo : result?.bestCombo ?? 0}</b> <span>${run ? "combo" : "best combo"}</span></p>
        <p class="rhy-live"><b data-ref="live">${run ? "–" : result ? `${result.percent}%` : "–"}</b> <span>in time</span></p>
      </div>
      <ol class="rhy-beats" data-ref="beats" aria-hidden="true">${Array.from({ length: meter }, (_, i) => `<li><span>${i + 1}</span></li>`).join("")}</ol>`;
  }
  const pipHTML = (k, score) => score === undefined
    ? `<li data-pip="${k}"><span>${k + 1}</span></li>`
    : `<li data-pip="${k}" class="is-done is-s${starsFor(score)}"><span>${score}%</span></li>`;

  function cueText() {
    if (run?.demo) return "An example: listen and follow the playhead.";
    if (result) return "Round over.";
    return s.mode === "echo" ? "Press Play: count in, listen with the notes hidden, then tap the rhythm back." : "Press Play, count in with the clicks, then tap every note.";
  }

  function controlsHTML() {
    const item = level(), [low, , high] = item.tempo, bpm = tempo();
    const toggle = (key, text, hidden = false) => hidden ? "" : `<label class="check-row"><input class="check" type="checkbox" data-set="${key}"${s[key] ? " checked" : ""}><span>${text}</span></label>`;
    return `<fieldset class="rhy-controls"${run ? " disabled" : ""}>
      <legend class="sr-only">Tempo and sounds</legend>
      <div class="rhy-tempo">
        <button type="button" class="metro-step" data-act="slower" aria-label="Slower">−</button>
        <p class="metro-readout"><output class="metro-bpm" data-ref="bpm">${bpm}</output><span class="metro-unit">bpm</span><small class="rhy-tempo-word" data-ref="word">${tempoWord(bpm)}</small></p>
        <button type="button" class="metro-step" data-act="faster" aria-label="Faster">+</button>
        <input class="metro-slider" type="range" min="${low}" max="${high}" value="${bpm}" aria-label="Tempo" data-ref="tempo">
      </div>
      <div class="rhy-switches">
        ${toggle("click", "Click on every beat")}
        ${toggle("guide", "Hear the rhythm as you tap", s.mode === "echo")}
        ${toggle("taps", "A note for every tap")}
        ${toggle("band", "Guitar chords")}
        ${toggle("counts", "Show the counting")}
      </div>
    </fieldset>`;
  }

  function actionsHTML() {
    if (run) return `<button type="button" class="btn btn--ghost" data-act="stop">${run.demo ? "Stop the example" : "Stop the round"}</button>`;
    const n = s.level, passed = result && result.n === n && result.stars > 0 && n < levels.length;
    return `<button type="button" class="btn" data-act="start">${result ? "Play again" : `Play level ${n}`}</button>
      ${passed ? `<button type="button" class="btn btn--light" data-act="next">Next level</button>` : ""}
      <button type="button" class="btn btn--ghost" data-act="demo">Hear an example</button>`;
  }

  function verdict(r) {
    if (!r.stars) return `Not passed yet: ${passMark}% passes level ${r.n}.${r.before ? ` Your best is ${r.before}%.` : ""}`;
    let text = r.stars === 3 ? "Three stars: perfect time." : r.stars === 2 ? `Two stars. ${starMarks[2]}% earns the third.` : `Level ${r.n} passed. ${starMarks[1]}% earns a second star.`;
    if (r.better && r.before) text += ` A new best: it was ${r.before}%.`;
    else if (!r.better && r.before > r.percent) text += ` Your best is ${r.before}%.`;
    return text;
  }

  function tipFor(r) {
    const parts = [], lag = Math.round(r.lag * 1000);
    if (Math.abs(lag) >= 20) parts.push(`You tapped about ${Math.abs(lag)} ms ${lag > 0 ? "late" : "early"} all the way through; a steady delay like that is not counted.`);
    if (r.early >= 3 && r.early >= 2 * r.late) parts.push("Most near misses were early: give each note its full length before the next.");
    else if (r.late >= 3 && r.late >= 2 * r.early) parts.push("Most near misses were late: look ahead to the next note while you tap this one.");
    if (r.miss >= 3) parts.push("Missed notes often come after a rest or a long note: keep counting through them.");
    if (r.extras >= 3) parts.push("Tap once for every note, not for every beat: a half note is one tap.");
    return parts.join(" ");
  }

  function resultHTML() {
    const r = result;
    if (!r) return "";
    const tip = tipFor(r);
    return `<h3 class="rhy-result-title">${r.percent}% in time</h3>${starsRow(r.stars)}
      <p>${escapeHtml(verdict(r))}</p>
      <ul class="rhy-tally">
        <li class="is-perfect"><b>${r.perfect}</b> perfect</li><li class="is-good"><b>${r.good}</b> good</li>
        <li class="is-late"><b>${r.early + r.late}</b> early or late</li><li class="is-miss"><b>${r.miss}</b> missed</li>
        ${r.extras ? `<li class="is-miss"><b>${r.extras}</b> extra</li>` : ""}<li><b>${r.bestCombo}</b> best combo</li>
      </ul>
      ${tip ? `<p class="meta">${escapeHtml(tip)}</p>` : ""}`;
  }

  function draw() {
    rows = rowsFor();
    const phrase = run ? run.phrases[Math.max(0, run.shown)] : result?.last.phrase ?? preview();
    const state = run ? (run.demo ? "demo" : "count") : result ? "done" : "ready";
    root.innerHTML = `<div class="rhythm" data-mode="${s.mode}">
      <div class="rhy-top">
        <div class="segment rhy-modes" role="group" aria-label="How to play">
          <button type="button" data-mode="read" aria-pressed="${s.mode === "read"}"${run ? " disabled" : ""}>Read and tap</button>
          <button type="button" data-mode="echo" aria-pressed="${s.mode === "echo"}"${run ? " disabled" : ""}>Listen and echo</button>
        </div>
      </div>
      <ol class="rhy-levels" aria-label="Levels" data-ref="levels">${levels.map((item, i) => levelButton(item, i + 1)).join("")}</ol>
      <div class="rhy-about" data-ref="about">${aboutHTML()}</div>
      <div class="rhy-stage" data-ref="stage" data-state="${state}">
        ${hudHTML(phrase.meter)}
        <p class="rhy-cue" data-ref="cue">${escapeHtml(cueText())}</p>
        <div class="rhy-sheet">
          <div class="rhy-staff" data-ref="staff">${staffSvg(phrase, { rows, counts: s.counts })}</div>
          <div class="rhy-curtain" data-ref="curtain" aria-hidden="true"><span data-ref="curtain-text">Listen…</span></div>
        </div>
        <button type="button" class="rhy-pad" data-act="pad"${run && !run.demo ? "" : " hidden"}><b data-ref="pad-text">Tap</b><span>Tap here, or press a key, on every note</span></button>
      </div>
      ${controlsHTML()}
      <div class="actions rhy-actions">${actionsHTML()}</div>
      <div class="rhy-result" data-ref="result" tabindex="-1">${resultHTML()}</div>
    </div>`;
    if (!run && result) paintGrades(result.last.grades, result.last.marks, false);
  }

  // Colours the shown phrase's notes by grade, puts back the marks of extra taps, and optionally
  // flashes a word over a note.
  function paintGrades(grades, marks, pop = false) {
    const svg = ref("staff")?.querySelector("svg");
    if (!svg) return;
    for (const [i, grade] of grades) mark(svg, i, grade, pop);
    for (const beat of marks) extraMark(svg, beat);
  }

  function mark(svg, i, grade, pop) {
    const node = svg.querySelector(`.rhy-ev[data-ev="${i}"]`);
    if (!node) return;
    node.classList.remove(...GRADES);
    node.classList.add(`is-${grade}`);
    if (!pop) return;
    const head = node.querySelector(".rhy-notehead");
    const x = head ? Number(head.getAttribute("cx")) : 0, y = head ? Number(head.getAttribute("cy")) - LINE : 0;
    const word = document.createElementNS("http://www.w3.org/2000/svg", "text");
    word.setAttribute("class", `rhy-pop is-${grade}`);
    word.setAttribute("x", f(x));
    word.setAttribute("y", y + 11);
    word.textContent = WORDS[grade];
    // One word at a time: on quick notes the last one would sit on top of this one.
    for (const other of svg.querySelectorAll(".rhy-pop")) other.remove();
    word.dataset.for = i;
    svg.querySelector(".rhy-marks")?.append(word);
    later(() => word.remove(), 900);
  }

  function extraMark(svg, beat) {
    const phrase = run ? run.phrases[run.shown] : result?.last.phrase;
    if (!phrase) return;
    const { row, x } = geometry(phrase, Number(svg.dataset.rows) || 1).beatAt(Math.max(0, Math.min(phrase.meter * BARS - .01, beat)));
    const y = row * ROW + LINE + 16;
    svg.querySelector(".rhy-marks")?.insertAdjacentHTML("beforeend", `<path class="rhy-extra" d="M${f(x - 4)} ${y - 4}l8 8m0-8l-8 8"/>`);
  }

  // ---- playing

  async function start(demo = false) {
    stop();
    let ctx;
    try { ctx = await context(); } catch (error) { announce(error.message); return; }
    if (run) return;
    const item = level(), bpm = tempo(), spb = 60 / bpm;
    const choices = meters(item);
    const meter = demo ? preview().meter : choices.length > 1 && Math.random() < .3 ? choices[1] : choices[0];
    const phrases = [];
    if (demo) phrases.push(preview());
    else for (let k = 0; k < PHRASES; k++) phrases.push(phraseFor(item, meter, phrases[k - 1]?.src));
    const echo = !demo && s.mode === "echo";
    const segs = phrases.flatMap((_, k) => [
      { kind: "count", k },
      ...(echo ? [0, 1].map(bar => ({ kind: "call", k, bar })) : []),
      ...[0, 1].map(bar => ({ kind: echo ? "resp" : "play", k, bar }))
    ]);
    const per = echo ? 5 : 3, barTime = meter * spb, t0 = ctx.currentTime + .3;
    run = {
      ctx, demo, mode: demo ? "read" : s.mode, n: s.level, meter, bpm, spb, barTime, t0, phrases, segs, per, echo,
      band: item.band[meter] ?? band4, onsets: [], extras: phrases.map(() => 0), marks: [], scores: [],
      shown: 0, curtain: echo, lag: clampLag(Number(s.lag) || 0), offsets: [], calib: [], combo: 0, bestCombo: 0,
      release: keepAwake(), raf: 0, revealed: new Set()
    };
    const fromOf = k => t0 + (k * per + per - BARS) * barTime;
    run.fromOf = fromOf;
    if (!demo) {
      phrases.forEach((phrase, k) => {
        const times = phrase.notes.map(ev => fromOf(k) + ev.start * spb);
        phrase.notes.forEach((ev, j) => {
          const gap = Math.min(j ? times[j] - times[j - 1] : 9, j < times.length - 1 ? times[j + 1] - times[j] : 9);
          run.onsets.push({ k, ev, t: times[j], w: Math.min(.2, .45 * gap), g: Math.min(.1, .3 * gap), p: Math.min(.045, .2 * gap), state: "pending", grade: null });
        });
      });
    }
    draw();
    showPhrase(0, echo);
    ref("stage").dataset.state = demo ? "demo" : "count";
    run.pulse = pulse(ctx, { interval: () => spb / 2, start: t0, tick });
    run.raf = requestAnimationFrame(frame);
    const stage = ref("stage"), box = stage.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    (demo ? root.querySelector('[data-act="stop"]') : root.querySelector('[data-act="pad"]'))?.focus({ preventScroll: true });
  }

  function strumChord(id, at, volume) {
    const chord = chordIndex.get(id);
    if (chord) strum(run.ctx, chordMidis(chord), at, { volume, spread: .018 });
  }

  // Every eighth of every bar: the clicks, the band, the notes of the example or of the phrase to
  // echo, and the lights in step with them.
  function tick(at, n) {
    const r = run;
    if (!r) return;
    const per = r.meter * 2, i = Math.floor(n / per), eighth = n % per;
    if (i >= r.segs.length) {
      if (n === r.segs.length * per) {
        if (s.band) strumChord(r.band[r.band.length - 1], at, .3);
        r.pulse.at(at + .55, finish);
      }
      return;
    }
    const seg = r.segs[i];
    if (eighth % 2 === 0) {
      const beat = eighth / 2;
      if (seg.kind === "count" || s.click) click(r.ctx, at, beat === 0 ? "accent" : "beat", "wood", { volume: seg.kind === "count" ? 1 : .7 });
      r.pulse.at(at, () => onBeat(i, beat));
    }
    if (eighth === 0 && seg.kind !== "count" && s.band) strumChord(r.band[(2 * seg.k + seg.bar) % (r.band.length - 1)], at, .15);
    const sounding = seg.kind === "call" || (seg.kind === "play" && (r.demo || s.guide));
    if (sounding) {
      for (const ev of r.phrases[seg.k].notes) {
        if (ev.bar === seg.bar && Math.round(ev.at * 2) === eighth) {
          pluck(r.ctx, seg.kind === "call" ? CALL_MIDI : TAP_MIDI, at, { volume: seg.kind === "call" ? .62 : .45, length: Math.max(.12, ev.beats * r.spb * .9) });
        }
      }
    }
  }

  function setCue(text) {
    const cue = ref("cue");
    if (cue && cue.textContent !== text) cue.textContent = text;
  }

  function onBeat(i, beat) {
    const r = run;
    if (!r) return;
    const beats = ref("beats");
    if (beats) [...beats.children].forEach((li, j) => li.classList.toggle("is-now", j === beat));
    if (beat !== 0) return;
    const seg = r.segs[i], stage = ref("stage");
    if (seg.kind === "count") {
      stage.dataset.state = r.demo ? "demo" : "count";
      for (const li of root.querySelectorAll("[data-pip]")) li.classList.toggle("is-now", Number(li.dataset.pip) === seg.k);
      setCue(`Count in: ${Array.from({ length: r.meter }, (_, j) => j + 1).join(", ")}…`);
      setPad("Count in…");
      if (seg.k > 0) {
        if (r.echo) r.pulse.at(r.t0 + i * r.barTime + .3, () => reveal(seg.k - 1));
        else r.pulse.at(r.t0 + i * r.barTime + Math.min(.35, r.spb * .5), () => showPhrase(seg.k, false));
      }
    } else if (seg.bar === 0) {
      stage.dataset.state = r.demo ? "demo" : seg.kind;
      if (seg.kind === "call") {
        showPhrase(seg.k, true);
        curtain("Listen…");
        setCue("Listen: the notes are hidden.");
        setPad("Listen…");
      } else if (seg.kind === "resp") {
        curtain("Your turn: tap it back");
        setCue("Your turn: tap the rhythm back.");
        setPad("Tap it back");
      } else {
        setCue(r.demo ? "Follow the playhead." : "Tap every note.");
        setPad("Tap");
      }
    }
  }

  function setPad(text) {
    const pad = ref("pad-text");
    if (pad && pad.textContent !== text) pad.textContent = text;
  }

  function curtain(text) {
    const node = ref("curtain");
    if (!node) return;
    node.classList.add("is-on");
    const label = ref("curtain-text");
    if (label) label.textContent = text;
  }

  function showPhrase(k, hidden) {
    const r = run;
    if (!r) return;
    r.shown = k;
    r.curtain = hidden;
    const phrase = r.phrases[k];
    r.geo = geometry(phrase, rows);
    const staff = ref("staff");
    if (!staff) return;
    staff.innerHTML = staffSvg(phrase, { rows, counts: s.counts, from: r.fromOf(k), spb: r.spb });
    // A phrase to echo is not read out before it is answered.
    if (hidden) staff.setAttribute("aria-hidden", "true");
    else staff.removeAttribute("aria-hidden");
    const grades = new Map(r.onsets.filter(o => o.k === k && o.grade).map(o => [o.ev.i, o.grade]));
    paintGrades(grades, r.marks.filter(m => m.k === k).map(m => m.beat), false);
    ref("curtain")?.classList.toggle("is-on", hidden);
  }

  // Echo: once the answer is in, the notes appear with how each tap went.
  function reveal(k) {
    const r = run;
    if (!r || r.revealed.has(k)) return;
    r.revealed.add(k);
    if (r.shown !== k) showPhrase(k, false);
    r.curtain = false;
    ref("staff")?.removeAttribute("aria-hidden");
    ref("curtain")?.classList.remove("is-on");
    ref("staff")?.querySelector("svg")?.classList.add("is-revealed");
    if (r.scores[k] !== undefined) announce(`Phrase ${k + 1}: ${r.scores[k]}%.`);
  }

  function frame() {
    const r = run;
    if (!r) return;
    const now = heard(r.ctx);
    for (const onset of r.onsets) if (onset.state === "pending" && now - r.lag > onset.t + onset.w) settle(onset, "miss");
    const head = ref("staff")?.querySelector(".rhy-playhead");
    if (head && r.geo) {
      const beat = (now - r.fromOf(r.shown)) / r.spb;
      const on = !r.curtain && beat >= 0 && beat < r.meter * BARS;
      head.classList.toggle("is-on", on);
      if (on) {
        const { row, x } = r.geo.beatAt(beat);
        head.setAttribute("transform", `translate(${f(x)} ${row * ROW})`);
      }
    }
    r.raf = requestAnimationFrame(frame);
  }

  const estimate = r => {
    const pool = r.offsets.length >= 4 ? r.offsets.slice(-9) : [...r.calib.slice(-4), ...r.offsets];
    return pool.length ? clampLag(median(pool)) : r.lag;
  };

  function tap(event) {
    const r = run;
    if (!r || r.demo) return;
    const T = heard(r.ctx, stampOf(event));
    if (s.taps) pluck(r.ctx, TAP_MIDI, r.ctx.currentTime + .005, { volume: .5, length: .2 });
    const pad = root.querySelector('[data-act="pad"]');
    if (pad) { pad.classList.remove("is-hit"); void pad.offsetWidth; pad.classList.add("is-hit"); }
    const h = T - r.lag;
    let target = null;
    for (const onset of r.onsets) {
      if (onset.state === "pending" && Math.abs(h - onset.t) <= onset.w && (!target || Math.abs(h - onset.t) < Math.abs(h - target.t))) target = onset;
    }
    if (target) {
      const error = h - target.t, size = Math.abs(error);
      r.offsets.push(T - target.t);
      r.lag = estimate(r);
      settle(target, size <= target.p ? "perfect" : size <= target.g ? "good" : error < 0 ? "early" : "late");
      return;
    }
    const i = Math.floor((h - r.t0) / r.barTime), seg = r.segs[i];
    if (!seg || seg.kind === "call") return;
    if (seg.kind === "count") {
      // Tapping along with the count-in tells how late this device and this hand are.
      const beat = Math.round((T - r.t0) / r.spb), offset = T - (r.t0 + beat * r.spb);
      if (Math.abs(offset) < Math.min(.3, .45 * r.spb)) { r.calib.push(offset); if (r.offsets.length < 4) r.lag = estimate(r); }
      return;
    }
    r.extras[seg.k]++;
    r.combo = 0;
    const beat = (h - r.fromOf(seg.k)) / r.spb;
    r.marks.push({ k: seg.k, beat });
    const svg = ref("staff")?.querySelector("svg");
    if (svg && r.shown === seg.k) extraMark(svg, beat);
    if (r.scores[seg.k] !== undefined) phraseDone(seg.k);
    hud();
  }

  function settle(onset, grade) {
    const r = run;
    onset.state = "done";
    onset.grade = grade;
    if (grade === "perfect" || grade === "good") {
      r.combo++;
      r.bestCombo = Math.max(r.bestCombo, r.combo);
      if (r.combo % 8 === 0) bump();
    } else r.combo = 0;
    const svg = ref("staff")?.querySelector("svg");
    if (svg && r.shown === onset.k) mark(svg, onset.ev.i, grade, !r.curtain);
    hud();
    if (r.onsets.every(o => o.k !== onset.k || o.state === "done")) phraseDone(onset.k);
  }

  function bump() {
    const combo = ref("combo")?.parentElement;
    if (!combo) return;
    combo.classList.remove("is-bump");
    void combo.offsetWidth;
    combo.classList.add("is-bump");
  }

  function hud() {
    const r = run;
    const combo = ref("combo");
    if (combo) combo.textContent = r.combo;
    const done = r.onsets.filter(o => o.state === "done");
    const live = ref("live");
    if (live) {
      const extras = r.extras.reduce((sum, n) => sum + n, 0);
      const points = done.reduce((sum, o) => sum + POINTS[o.grade], 0) - EXTRA_COST * extras;
      live.textContent = done.length ? `${Math.max(0, Math.round(100 * points / done.length))}%` : "–";
    }
  }

  function phraseDone(k) {
    const r = run;
    const first = r.scores[k] === undefined;
    r.scores[k] = tally(r.onsets.filter(o => o.k === k), r.extras[k]).percent;
    const pip = root.querySelector(`[data-pip="${k}"]`);
    if (pip) pip.outerHTML = pipHTML(k, r.scores[k]);
    if (first && !r.echo) announce(`Phrase ${k + 1}: ${r.scores[k]}%.`);
  }

  function finish() {
    const r = run;
    if (!r) return;
    if (r.demo) { stop(); draw(); root.querySelector('[data-act="demo"]')?.focus({ preventScroll: true }); return; }
    for (const onset of r.onsets) if (onset.state === "pending") settle(onset, "miss");
    const extras = r.extras.reduce((sum, n) => sum + n, 0);
    const total = tally(r.onsets, extras);
    const id = `rhythm.${r.mode}.L${r.n}`, before = best(r.mode, r.n);
    const better = total.hits > 0 && total.percent > 0 && Boolean(api.record?.(id, total.percent));
    if (r.offsets.length >= 6) { s.lag = Math.round(clampLag(median(r.offsets)) * 1000) / 1000; saved.save(); }
    const last = PHRASES - 1;
    result = {
      ...total, n: r.n, mode: r.mode, before, better, stars: starsFor(total.percent), starsBefore: starsFor(before),
      lag: r.lag, bestCombo: r.bestCombo, scores: r.phrases.map((_, k) => r.scores[k] ?? tally(r.onsets.filter(o => o.k === k), r.extras[k]).percent),
      last: { phrase: r.phrases[last], grades: new Map(r.onsets.filter(o => o.k === last).map(o => [o.ev.i, o.grade])), marks: r.marks.filter(m => m.k === last).map(m => m.beat) }
    };
    stop();
    draw();
    ref("staff")?.querySelector("svg")?.classList.add("is-revealed");
    const node = ref("result");
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "nearest" });
    announce(`${result.percent}% in time. ${verdict(result)}`);
    if (total.hits) {
      api.reward?.({ source: "rhythm", skill: "rhythm", xp: Math.round(total.percent / 10), cap: 60, metric: "n.rhythm", amount: 1, label: `Rhythm level ${r.n}: ${total.percent}% in time` });
      const gained = result.stars - result.starsBefore;
      if (better && gained > 0) api.reward?.({ source: "rhythm-stars", skill: "rhythm", xp: 10 * gained, label: `${starWords[result.stars]} on rhythm level ${r.n}${r.mode === "echo" ? " by ear" : ""}` });
    }
  }

  function stop() {
    if (!run) return;
    run.pulse?.stop();
    cancelAnimationFrame(run.raf);
    run.release?.();
    run = null;
  }

  function halt(message = "Stopped.") {
    if (!run) return;
    const demo = run.demo;
    stop();
    draw();
    announce(message);
    root.querySelector(`[data-act="${demo ? "demo" : "start"}"]`)?.focus({ preventScroll: true });
  }

  function setTempo(value) {
    const [low, , high] = level().tempo;
    s.tempos[s.level] = Math.max(low, Math.min(high, Math.round(value)));
    saved.save();
    const bpm = tempo();
    const out = ref("bpm");
    if (out) out.textContent = bpm;
    const word = ref("word");
    if (word) word.textContent = tempoWord(bpm);
    const slider = ref("tempo");
    if (slider && Number(slider.value) !== bpm) slider.value = bpm;
  }

  // ---- events

  function onClick(event) {
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    if (button.dataset.mode && !run) {
      if (button.dataset.mode !== s.mode) {
        s.mode = button.dataset.mode;
        result = null;
        saved.save();
        draw();
      }
      root.querySelector(`[data-mode="${s.mode}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (button.dataset.level && !run) {
      const n = Number(button.dataset.level);
      if (n !== s.level) {
        s.level = n;
        result = null;
        saved.save();
        draw();
      }
      root.querySelector(`[data-level="${n}"]`)?.focus({ preventScroll: true });
      return;
    }
    const act = button.dataset.act;
    if (act === "start") start(false);
    else if (act === "demo") start(true);
    else if (act === "stop") halt();
    else if (act === "next" && s.level < levels.length) {
      s.level++;
      result = null;
      saved.save();
      draw();
      root.querySelector('[data-act="start"]')?.focus({ preventScroll: true });
    } else if (act === "slower") setTempo(tempo() - 2);
    else if (act === "faster") setTempo(tempo() + 2);
  }

  function onDown(event) {
    if (!run || run.demo || event.button > 0) return;
    if (!event.target.closest('[data-act="pad"], .rhy-stage')) return;
    event.preventDefault();
    tap(event);
  }

  function onInput(event) {
    const input = event.target;
    if (input.matches('[data-ref="tempo"]')) setTempo(Number(input.value));
    else if (input.dataset.set) {
      s[input.dataset.set] = input.checked;
      saved.save();
      if (input.dataset.set === "counts" && !run) {
        const staff = ref("staff");
        if (staff) staff.innerHTML = staffSvg(result?.last.phrase ?? preview(), { rows, counts: s.counts });
        if (result) {
          paintGrades(result.last.grades, result.last.marks, false);
          staff?.querySelector("svg")?.classList.add("is-revealed");
        }
      }
    }
  }

  function onKey(event) {
    if (!root.isConnected) return;
    if (run) {
      if (event.key === "Escape") { event.preventDefault(); halt(); return; }
      // A letter, a digit, Space or Enter taps; other keys (arrows, F5…) keep their own jobs.
      if (run.demo || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.key.length !== 1 && event.key !== "Enter")) return;
      if (event.target.closest?.("input, select, textarea, [contenteditable]")) return;
      // Enter and Space still work the button or link that has the focus (Stop the round).
      if ((event.key === "Enter" || event.key === " ") && event.target.closest?.('a, button:not([data-act="pad"])')) return;
      event.preventDefault();
      tap(event);
      return;
    }
    if (spaceFor(event)) { event.preventDefault(); start(false); }
  }

  function onHide() {
    if (document.visibilityState === "hidden" && run) halt("Stopped: the page was hidden.");
  }

  let resizing = 0;
  const watcher = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      const next = rowsFor();
      if (next === rows) return;
      rows = next;
      if (run) showPhrase(run.shown, run.curtain);
      else {
        const staff = ref("staff");
        if (staff) staff.innerHTML = staffSvg(result?.last.phrase ?? preview(), { rows, counts: s.counts });
        if (result) {
          paintGrades(result.last.grades, result.last.marks, false);
          staff?.querySelector("svg")?.classList.add("is-revealed");
        }
      }
    });
  }) : null;

  root.addEventListener("click", onClick);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("input", onInput);
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onHide);
  draw();
  watcher?.observe(root);
  return () => {
    stop();
    for (const id of timers) clearTimeout(id);
    timers.clear();
    watcher?.disconnect();
    cancelAnimationFrame(resizing);
    root.removeEventListener("click", onClick);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("input", onInput);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onHide);
  };
}
