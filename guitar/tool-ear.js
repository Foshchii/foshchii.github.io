// The ear trainer (#practice/ear): name the distance between two notes, name a chord's kind, and
// play short phrases back on the guitar while the microphone listens (or tap their names).
// It imports nothing: academy.js mounts it with `api`, the practice tools' toolApi plus play(),
// listen(), settings() and today() (earApi there). Its levels, tests and records: README.md.

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const TAP_LABELS = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
const ORD = ['open', '1st', '2nd', '3rd', '4th', '5th', '6th'];
const STRINGS = [[6, 40], [5, 45], [4, 50], [3, 55], [2, 59], [1, 64]];

const EX = {
  intervals: { label: 'Intervals', levels: 10 },
  chords: { label: 'Chords', levels: 5 },
  echo: { label: 'Play it back', levels: 5 },
};
const EX_IDS = ['intervals', 'chords', 'echo'];

const IV_NAMES = ['', 'Minor 2nd', 'Major 2nd', 'Minor 3rd', 'Major 3rd', 'Perfect 4th', 'Tritone',
  'Perfect 5th', 'Minor 6th', 'Major 6th', 'Minor 7th', 'Major 7th', 'Octave'];
const IV_ADDS = [[7, 12], [4], [5], [3], [1, 2], [8, 9], [6, 10, 11]];
const IV_TIPS = ['',
  'One fret apart, the smallest step: the F falling to E at the end of a flamenco cadence.',
  'Two frets apart: open D up to the E at the 4th string\'s 2nd fret, like the start of "Frère Jacques".',
  'Three frets apart: the open high E up to the G at its 3rd fret, like the start of "Greensleeves".',
  'The open G and B strings: bright, like the start of "When the Saints Go Marching In".',
  'Like two neighbouring open strings, such as low E to A, or the start of "Amazing Grace".',
  'Exactly half an octave: the B and F inside G7, which want to settle on C and E.',
  'The two notes of a power chord, like the leap in "Twinkle, Twinkle, Little Star".',
  'A Major 3rd turned upside down, bittersweet: open B up to the G at the 1st string\'s 3rd fret.',
  'The open G and open high E strings, like the start of "My Bonnie Lies over the Ocean".',
  'Restless and bluesy: in D7, the open D and the C at the 2nd string\'s 1st fret.',
  'One fret short of an octave: the F at the 4th string\'s 3rd fret and the open high E in Fmaj7.',
  'The same note, higher: any open string and its 12th fret.'];
const IV_ABOUT = [
  'Perfect 5th and Octave, played upwards.',
  'Adds the Major 3rd. Played upwards.',
  'Adds the Perfect 4th. Played upwards.',
  'Adds the Minor 3rd. Played upwards.',
  'Adds the Minor 2nd and Major 2nd. Played upwards.',
  'Adds the Minor 6th and Major 6th. Played upwards.',
  'All 12: adds the Minor 7th, Major 7th and Tritone. Played upwards.',
  'All 12, played downwards: the higher note first.',
  'All 12, played together: both notes at once.',
  'All 12, played upwards, downwards or together, at random.'];

const QUALITIES = ['Major', 'Minor', 'Seventh', 'Major 7th', 'Suspended 2nd'];
const Q_TIPS = {
  'Major': 'Root, Major 3rd and Perfect 5th: the open, settled sound of E, A, D, C and G.',
  'Minor': 'The 3rd drops a fret: the G♯ of E becomes the open G of Em, and the mood darkens.',
  'Seventh': 'Seventh here means the dominant 7th: a major chord plus a Minor 7th, restless, so E7 leans towards A.',
  'Major 7th': 'A major chord plus a Major 7th, one fret below the root: soft and dreamy, like the open high E on top of Fmaj7.',
  'Suspended 2nd': 'No 3rd, so neither major nor minor: lift the finger off the 2nd string of A and you have Asus2.',
};
const CHORDS = [
  ['E', 'Major', 'E', [40, 47, 52, 56, 59, 64]],
  ['A', 'Major', 'A', [45, 52, 57, 61, 64]],
  ['D', 'Major', 'D', [50, 57, 62, 66]],
  ['C', 'Major', 'C', [48, 52, 55, 60, 64]],
  ['G', 'Major', 'G', [43, 47, 50, 55, 59, 67]],
  ['Em', 'Minor', 'E', [40, 47, 52, 55, 59, 64]],
  ['Am', 'Minor', 'A', [45, 52, 57, 60, 64]],
  ['Dm', 'Minor', 'D', [50, 57, 62, 65]],
  ['E7', 'Seventh', 'E', [40, 47, 50, 56, 59, 64]],
  ['A7', 'Seventh', 'A', [45, 52, 55, 61, 64]],
  ['D7', 'Seventh', 'D', [50, 57, 60, 66]],
  ['G7', 'Seventh', 'G', [43, 47, 50, 55, 59, 65]],
  ['B7', 'Seventh', 'B', [47, 51, 57, 59, 66]],
  ['Fmaj7', 'Major 7th', 'F', [53, 57, 60, 64]],
  ['F (flamenco shape)', 'Major 7th', 'F', [41, 48, 53, 57, 60, 64]],
  ['Asus2', 'Suspended 2nd', 'A', [45, 52, 57, 59, 64]],
  ['Dsus2', 'Suspended 2nd', 'D', [50, 57, 62, 64]],
].map(([name, q, root, notes]) => ({ name, q, root, notes }));
const CH_ABOUT = [
  'Major and Minor, strummed.',
  'Adds the Seventh. Strummed.',
  'Adds the Major 7th. Strummed.',
  'Adds the Suspended 2nd. Strummed.',
  'All five, played one string at a time.'];

const OPEN = [40, 45, 50, 55, 59, 64];
const NATURALS = [40, 41, 43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67];
const FIRST_POSITION = Array.from({ length: 29 }, (_, i) => 40 + i);
const ECHO_ABOUT = [
  'One open string.',
  'One natural note in first position: no sharps or flats.',
  'Two natural notes, no more than a 5th apart.',
  'Three natural notes, each a step or a 3rd from the one before.',
  'Three notes anywhere in first position, sharps and flats included, no more than a 5th apart.'];

const MIC_BLOCKED = 'The microphone is blocked for this site. Allow it in the browser\'s settings for this website, then try again.';
const MIC_FAILED = 'The microphone did not start. Try again.';
const MIC_NONE = 'The microphone is not available here, so tap the note names instead.';
const MIC_TIP = 'The microphone waits until the notes have played, so it does not catch its own sound. Headphones help.';
const TEST_LENGTH = 10;
const PASS_MARK = 9;
const REPLAYS = 3;
const ECHO_LIMIT_MS = 20000;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pc = m => ((m % 12) + 12) % 12;
const noteName = m => NAMES[pc(m)];
const noteFull = m => noteName(m) + (Math.floor(m / 12) - 1);
const rand = n => Math.floor(Math.random() * n);
const pick = list => list[rand(list.length)];
const withArticle = name => (name === 'Octave' ? 'an ' : 'a ') + name;
const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const sequence = notes => notes.map(noteName).join(', then ');
const ivItems = level => IV_ADDS.slice(0, Math.min(level, 7)).flat().sort((a, b) => a - b);
const chordItems = level => QUALITIES.slice(0, Math.min(level + 1, QUALITIES.length));

function pickWeighted(items, weight) {
  const ws = items.map(weight);
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r < 0) return items[i]; }
  return items[items.length - 1];
}

// Where to play a note in first position (frets 0 to 4), at its exact pitch.
function where(m) {
  const spots = [];
  for (const [string, open] of STRINGS) {
    const fret = m - open;
    if (fret >= 0 && fret <= 4) spots.push({ string, fret });
  }
  spots.sort((a, b) => a.fret - b.fret);
  const text = spots.map(s => (s.fret ? `${ORD[s.string]} string, ${ORD[s.fret]} fret` : `${ORD[s.string]} string open`));
  return `${noteName(m)}: ${text.join(', or ')}`;
}

function octaveMessage(heard, target) {
  const k = Math.round((heard - target) / 12);
  const size = Math.abs(k) === 1 ? 'an octave' : Math.abs(k) === 2 ? 'two octaves' : `${Math.abs(k)} octaves`;
  return k > 0 ? `Right note, but ${size} too high. Try it lower.` : `Right note, but ${size} too low. Try it higher.`;
}

function micError(err) {
  const name = err && err.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return MIC_BLOCKED;
  if (name === 'NotSupportedError') return (err && err.message) || MIC_FAILED;
  return MIC_FAILED;
}

export function mountEar(root, api) {
  const hasMic = typeof api.listen === 'function';
  let dead = false;
  const call = (fn, fallback) => {
    try { const value = fn(); return value === undefined ? fallback : value; } catch { return fallback; }
  };
  const announce = text => { if (!dead && text) call(() => api.announce(text)); };
  const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

  // Progress records, cached until a test is saved.
  const bests = new Map();
  const best = id => {
    if (!bests.has(id)) bests.set(id, num(call(() => api.best(id), 0)));
    return bests.get(id);
  };
  const suggest = ex => {
    for (let n = 1; n <= EX[ex].levels; n++) if (best(`ear.${ex}.L${n}`) < PASS_MARK) return n;
    return EX[ex].levels;
  };

  // Settings on this device: the exercise, each exercise's level (0 = not chosen yet) and the switches.
  const FLAGS = { slower: false, arpeggio: false, autoNext: true, anyOctave: false };
  const store = call(() => api.settings({ exercise: 'intervals', level: { intervals: 0, chords: 0, echo: 0 }, ...FLAGS }), null);
  const cfg = store && store.value && typeof store.value === 'object' ? store.value : {};
  if (!EX_IDS.includes(cfg.exercise)) cfg.exercise = 'intervals';
  if (!cfg.level || typeof cfg.level !== 'object') cfg.level = {};
  for (const ex of EX_IDS) {
    const n = cfg.level[ex];
    if (!Number.isInteger(n) || n < 1 || n > EX[ex].levels) cfg.level[ex] = suggest(ex);
  }
  for (const key of Object.keys(FLAGS)) if (typeof cfg[key] !== 'boolean') cfg[key] = FLAGS[key];
  const save = () => call(() => store.save());

  // S.phase: 'ready', 'starting' (the microphone is starting), 'asking', 'answered' or 'result'.
  const S = { mode: 'practice', phase: 'ready', q: null, test: null, result: null, note: '', tap: !hasMic };
  const stats = new Map();
  let lastChord = null, lastPhrase = '';
  let advanceTimer = 0, tickTimer = 0, startToken = 0;
  let soundStop = null, soundToken = 0;
  let micStop = null, micToken = 0, micState = 'off', micMessage = '';
  let gateUntil = 0, lastCaught = null, track = null, heardUntil = 0;
  const refs = {};
  const curLevel = () => cfg.level[cfg.exercise];
  const statKey = () => `${cfg.exercise}.${curLevel()}`;
  const stat = () => {
    const key = statKey();
    if (!stats.has(key)) stats.set(key, { right: 0, total: 0, confused: new Map(), weights: new Map() });
    return stats.get(key);
  };
  const confuse = text => {
    if (S.test) return;
    const map = stat().confused;
    map.set(text, (map.get(text) || 0) + 1);
  };
  const clearAdvance = () => { clearTimeout(advanceTimer); advanceTimer = 0; };
  const stopTick = () => { clearInterval(tickTimer); tickTimer = 0; };
  const setText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };

  // ---- Sound and microphone ----
  function stopSound() {
    soundToken++;
    const stop = soundStop;
    soundStop = null;
    if (stop) call(stop);
  }
  function play(notes) {
    stopSound();
    const token = soundToken;
    let pending;
    try { pending = Promise.resolve(api.play(notes)); } catch (err) { pending = Promise.reject(err); }
    return pending.then(stop => {
      if (typeof stop !== 'function') return false;
      if (dead || token !== soundToken) { call(stop); return false; }
      soundStop = stop;
      return true;
    }, () => false);
  }
  function stopMic() {
    micToken++;
    const stop = micStop;
    micStop = null;
    if (stop) call(stop);
    if (micState !== 'failed') micState = 'off';
  }
  function startMic() {
    if (micState === 'on') return Promise.resolve(true);
    const token = ++micToken;
    micState = 'starting';
    const onFrame = f => { if (!dead && token === micToken) frame(f); };
    let pending;
    try { pending = Promise.resolve(api.listen(onFrame)); } catch (err) { pending = Promise.reject(err); }
    return pending.then(stop => {
      if (dead || token !== micToken) { if (typeof stop === 'function') call(stop); return false; }
      micStop = typeof stop === 'function' ? stop : null;
      micState = 'on';
      micMessage = '';
      return true;
    }, err => {
      if (dead || token !== micToken) return false;
      micState = 'failed';
      micMessage = micError(err);
      return false;
    });
  }

  // ---- The parts that stay put ----
  const check = (key, text) => `<label class="ear-check"><input type="checkbox" data-set="${key}"${cfg[key] ? ' checked' : ''}><span>${text}</span></label>`;
  root.innerHTML = `<div class="ear">
  <div class="tabs tabs--three" role="group" aria-label="Exercise">${EX_IDS.map(id => `<button type="button" data-act="ex" data-ex="${id}" aria-pressed="false">${EX[id].label}</button>`).join('')}</div>
  <div class="ear-bar">
    <label class="field">Level<select data-top="level"></select></label>
    <div class="segment ear-mode" role="group" aria-label="Mode"><button type="button" data-act="mode" data-mode="practice" aria-pressed="false">Practise</button><button type="button" data-act="mode" data-mode="test" aria-pressed="false">Take the test</button></div>
  </div>
  <div class="ear-about" data-top="about"></div>
  <div class="ear-stage" data-top="stage"></div>
  <div class="ear-stats" data-top="stats"></div>
  <details class="disclosure ear-settings">
    <summary>Settings</summary>
    <div class="ear-checks">
      ${check('slower', 'Slower playback')}
      ${check('arpeggio', 'Chords one string at a time (in practice; level 5 always plays them that way)')}
      ${check('autoNext', 'Go on by itself after a right answer')}
      ${check('anyOctave', 'Play it back: count the right note in any octave')}
      <p class="meta">Keys: 1 to 9, 0, - and = choose an answer. R plays again. Enter or N goes on.</p>
    </div>
  </details>
</div>`;
  const top = {};
  for (const el of root.querySelectorAll('[data-top]')) top[el.dataset.top] = el;

  // ---- Rendering ----
  const levelAbout = (ex, n) => (ex === 'intervals' ? IV_ABOUT : ex === 'chords' ? CH_ABOUT : ECHO_ABOUT)[n - 1];
  let levelHTML = '';
  function renderTop() {
    for (const b of root.querySelectorAll('[data-act="ex"]')) b.setAttribute('aria-pressed', String(b.dataset.ex === cfg.exercise));
    for (const b of root.querySelectorAll('[data-act="mode"]')) b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode));
    const ex = cfg.exercise, sug = suggest(ex);
    let html = '';
    for (let n = 1; n <= EX[ex].levels; n++) {
      const b = best(`ear.${ex}.L${n}`);
      let text = `Level ${n}`;
      if (b >= PASS_MARK) text += `, passed (best ${b})`;
      else if (n === sug) text += b > 0 ? `, suggested (best ${b})` : ', suggested';
      else if (b > 0) text += `, best ${b}`;
      html += `<option value="${n}">${text}</option>`;
    }
    if (html !== levelHTML) { top.level.innerHTML = html; levelHTML = html; }
    top.level.value = String(curLevel());
  }
  function renderAbout() {
    const ex = cfg.exercise, n = curLevel(), b = best(`ear.${ex}.L${n}`);
    const score = b > 0 ? `Best test score: ${b} out of 10${b >= PASS_MARK ? ', passed' : ''}.` : 'No test taken yet.';
    const today = num(call(() => api.today('n.ear'), 0));
    top.about.innerHTML = `<p><strong>Level ${n} of ${EX[ex].levels}.</strong> ${esc(levelAbout(ex, n))}</p><p class="meta">${score} Today: ${today} right.</p>`;
  }
  function renderStats() {
    const st = S.mode === 'practice' ? stats.get(statKey()) : null;
    if (!st || !st.total) { top.stats.innerHTML = ''; return; }
    const pairs = [...st.confused].sort((a, b) => b[1] - a[1]).slice(0, 3);
    top.stats.innerHTML = `<p><strong>${st.right} right out of ${st.total}</strong> in this practice.</p>` +
      (pairs.length ? `<p class="meta">Most often confused:</p><ul class="meta">${pairs.map(([k, c]) => `<li>${esc(k)}: ${times(c)}</li>`).join('')}</ul>` : '');
  }
  function promptText() {
    const ex = cfg.exercise;
    if (ex === 'intervals') return 'Two notes play. Name the distance between them.';
    if (ex === 'chords') return 'A chord plays. Name what kind of chord it is.';
    const one = curLevel() <= 2;
    if (S.tap) return one ? 'A note plays. Tap its name.' : 'Notes play. Tap their names in order.';
    return one ? 'A note plays. Play it back on your guitar.' : 'Notes play. Play them back on your guitar.';
  }
  function readyHTML() {
    let h = `<p class="quiz-prompt">${promptText()}</p>`;
    h += `<p class="meta">${S.mode === 'test'
      ? `Test: ${TEST_LENGTH} questions, with up to ${REPLAYS} replays each. ${PASS_MARK} right passes the level.`
      : 'Practise: questions keep coming, and the ones you miss come back more often.'}</p>`;
    if (cfg.exercise === 'echo') {
      if (hasMic) {
        h += `<div class="segment ear-mode" role="group" aria-label="Answer with"><button type="button" data-act="input" data-input="mic" aria-pressed="${!S.tap}">Microphone</button><button type="button" data-act="input" data-input="tap" aria-pressed="${S.tap}">Tap note names</button></div>`;
      }
      const msg = !hasMic ? MIC_NONE : micState === 'failed' ? micMessage : S.tap ? '' : MIC_TIP;
      if (msg) h += `<p class="meta">${esc(msg)}</p>`;
    }
    if (S.note) h += `<p>${esc(S.note)}</p>`;
    if (S.phase === 'starting') h += '<p class="ear-heard" tabindex="-1" data-ref="starting">Starting the microphone. If the browser asks, allow it.</p>';
    else h += `<div class="actions"><button type="button" class="btn" data-act="start">${S.mode === 'test' ? 'Start the test' : 'Start'}</button></div>`;
    return h;
  }
  function optionsHTML(q, done) {
    return `<div class="answer-options">${q.items.map((it, i) => {
      const label = q.kind === 'interval' ? IV_NAMES[it] : it;
      let mark = '', sr = '';
      if (done && it === q.answer) { mark = ' data-correct="true"'; sr = q.right ? ', right, your answer' : ', the right answer'; }
      else if (done && it === q.chosen) { mark = ' data-wrong="true"'; sr = ', your answer'; }
      return `<button type="button" class="answer" data-act="answer" data-value="${i}" aria-keyshortcuts="${KEYS[i]}"${mark}${done ? ' disabled' : ''}><kbd aria-hidden="true">${KEYS[i]}</kbd>${esc(label)}${sr ? `<span class="sr-only">${sr}</span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function notesHTML(q, done) {
    return `<div class="answer-options ear-notes">${TAP_LABELS.map((label, i) => {
      let mark = '';
      if (done && q.right && q.notes.some(m => pc(m) === i)) mark = ' data-correct="true"';
      else if (done && !q.right && pc(q.notes[q.idx]) === i) mark = ' data-correct="true"';
      else if (done && q.tapWrong === i) mark = ' data-wrong="true"';
      return `<button type="button" class="answer" data-act="tap" data-value="${i}" aria-keyshortcuts="${KEYS[i]}"${mark}${done ? ' disabled' : ''}><kbd aria-hidden="true">${KEYS[i]}</kbd>${label}</button>`;
    }).join('')}</div>`;
  }
  function slotsHTML(q, done) {
    return q.notes.map((m, i) => {
      const got = q.caught[i] !== undefined;
      if (got || done) return `<li data-state="${got ? 'caught' : 'missed'}"><span class="sr-only">Note ${i + 1}, ${got ? 'caught' : 'missed'}: </span>${noteName(m)}</li>`;
      const now = i === q.idx;
      return `<li data-state="${now ? 'next' : 'waiting'}"><span aria-hidden="true">${i + 1}</span><span class="sr-only">Note ${i + 1}, ${now ? 'next' : 'still to come'}</span></li>`;
    }).join('');
  }
  const hintText = q => {
    const i = Math.min(q.idx, q.notes.length - 1);
    return q.notes.length > 1 ? `Note ${i + 1} is ${where(q.notes[i])}.` : `It is ${where(q.notes[i])}.`;
  };
  const hintHTML = q => `<div class="ear-hint" data-ref="hint"${q.hint ? '' : ' hidden'}><p><strong>Hint.</strong> <span data-ref="hinttext">${esc(hintText(q))}</span></p><div class="actions"><button type="button" class="btn btn--ghost btn--small" data-act="replay">Hear it again</button><button type="button" class="btn btn--small" data-act="showme">Show me</button></div></div>`;
  function replayHTML(q, done) {
    const limited = !!S.test && !done;
    const label = limited ? `Play again (${q.replaysLeft} left)` : 'Play again';
    return `<button type="button" class="btn btn--ghost" data-act="replay" data-ref="replay" aria-keyshortcuts="r"${limited && q.replaysLeft <= 0 ? ' aria-disabled="true"' : ''}>${label}</button>`;
  }
  const bothText = q => (q.kind === 'interval'
    ? `Hear both plays the ${IV_NAMES[q.answer]}, then your ${IV_NAMES[q.chosen]}.`
    : `Hear both plays ${q.chord.name} (${q.answer}), then ${q.other.name} (${q.chosen}).`);
  function questionHTML() {
    const q = S.q, done = S.phase === 'answered';
    let h = `<p class="quiz-prompt">${promptText()}</p>`;
    if (S.test) h += `<p class="meta">Question ${done ? S.test.n : S.test.n + 1} of ${TEST_LENGTH}.</p>`;
    if (q.kind === 'echo') {
      h += `<ol class="ear-slots" data-ref="slots" aria-label="The notes">${slotsHTML(q, done)}</ol>`;
      if (S.tap) h += notesHTML(q, done);
      else if (!done) h += '<div class="ear-mic"><p class="ear-heard" data-ref="status">Listen first.</p><div class="track ear-meter" aria-hidden="true"><span data-ref="meter"></span></div><p class="meta" data-ref="heard">Waiting for the notes to finish.</p></div>';
    } else h += optionsHTML(q, done);
    const state = done ? ` data-state="${q.right ? 'right' : 'wrong'}"` : '';
    h += `<p class="quiz-feedback" data-ref="feedback"${state}>${done ? esc(q.feedback) : ''}</p>`;
    if (done) h += `<p class="ear-tip">${esc(q.tip)}</p>`;
    if (!done && q.kind === 'echo' && !S.tap && !S.test) h += hintHTML(q);
    const both = done && !q.right && q.kind !== 'echo';
    h += '<div class="actions">';
    if (done) h += `<button type="button" class="btn" data-act="next" aria-keyshortcuts="n">${S.test && S.test.n >= TEST_LENGTH ? 'See your score' : 'Next'}</button>`;
    h += replayHTML(q, done);
    if (both) h += '<button type="button" class="btn btn--ghost" data-act="both">Hear both</button>';
    h += '</div>';
    if (both) h += `<p class="meta">${esc(bothText(q))}</p>`;
    return h;
  }
  const passLine = r => (r.passed ? (r.newlyPassed ? `Passed. Level ${r.n} is done.` : 'Passed again.') : `Not passed yet: ${PASS_MARK} right passes the level.`);
  const bestLine = r => (r.newBest ? 'A new best for this level.' : r.before > 0 ? `Your best is still ${r.before} out of 10.` : '');
  function resultHTML() {
    const r = S.result, last = r.n >= EX[r.ex].levels;
    const primary = !r.passed ? 'practise' : last ? 'again' : 'nextlevel';
    const button = (act, text) => `<button type="button" class="btn${act === primary ? '' : ' btn--ghost'}" data-act="${act}"${act === primary ? ' data-primary' : ''}>${text}</button>`;
    const bl = bestLine(r);
    return `<div class="ear-result"><h2>${r.score} out of ${TEST_LENGTH}</h2><p>${passLine(r)}</p>${bl ? `<p>${bl}</p>` : ''}</div>` +
      `<div class="actions">${button('again', 'Try again')}${button('practise', 'Practise this level')}${last ? '' : button('nextlevel', 'Next level')}</div>`;
  }
  function render(focus) {
    if (dead) return;
    renderTop();
    renderAbout();
    renderStats();
    top.stage.innerHTML = S.phase === 'result' ? resultHTML() : S.phase === 'asking' || S.phase === 'answered' ? questionHTML() : readyHTML();
    for (const key of Object.keys(refs)) delete refs[key];
    for (const el of top.stage.querySelectorAll('[data-ref]')) refs[el.dataset.ref] = el;
    if (focus) moveFocus(focus);
  }
  function moveFocus(what) {
    const active = document.activeElement;
    if (active && active !== document.body && !root.contains(active)) return; // don't pull focus from elsewhere on the page
    const st = top.stage;
    const el = what === 'first' ? st.querySelector('.answer:not(:disabled)') || refs.replay
      : what === 'next' ? st.querySelector('[data-act="next"]')
      : what === 'start' ? st.querySelector('[data-act="start"]')
      : what === 'result' ? st.querySelector('[data-primary]')
      : what === 'input' ? st.querySelector('[data-act="input"][aria-pressed="true"]')
      : refs[what];
    if (el) el.focus();
  }

  // ---- Questions ----
  function makeQuestion() {
    const ex = cfg.exercise, level = curLevel();
    const weights = S.test ? null : stat().weights;
    const choose = list => (weights ? pickWeighted(list, it => weights.get(it) || 1) : pick(list));
    if (ex === 'intervals') {
      const items = ivItems(level);
      const dir = level <= 7 ? 'up' : level === 8 ? 'down' : level === 9 ? 'together' : pick(['up', 'down', 'together']);
      return { kind: 'interval', items, answer: choose(items), low: 45 + rand(20), dir };
    }
    if (ex === 'chords') {
      const items = chordItems(level);
      const quality = choose(items);
      const chord = pick(CHORDS.filter(c => c.q === quality && c !== lastChord));
      lastChord = chord;
      return { kind: 'chord', items, answer: quality, chord, arp: level === 5 || (!S.test && cfg.arpeggio) };
    }
    let options = level === 1 ? OPEN.map(m => [m]) : level === 2 ? NATURALS.map(m => [m]) : Array.from({ length: 8 }, () => phrase(level));
    options = options.filter(p => p.join() !== lastPhrase);
    if (!options.length) options = [phrase(Math.max(3, level))];
    const notes = weights ? pickWeighted(options, p => Math.max(...p.map(m => weights.get(m) || 1))) : pick(options);
    lastPhrase = notes.join();
    return { kind: 'echo', notes, idx: 0, caught: [], wrongs: 0, listenMs: 0, late: false, lateIdx: 0, hint: false };
  }
  function intervalNotes(low, semis, dir) {
    const high = low + semis;
    if (dir === 'together') return [{ midi: low, at: 0, volume: 0.6, length: 2 }, { midi: high, at: 0, volume: 0.6, length: 2 }];
    const gap = cfg.slower ? 1.2 : 0.75;
    const [first, second] = dir === 'down' ? [high, low] : [low, high];
    return [{ midi: first, at: 0, volume: 0.7, length: gap }, { midi: second, at: gap, volume: 0.7, length: 1.8 }];
  }
  function chordNotes(chord, arp) {
    const gap = arp ? (cfg.slower ? 0.45 : 0.3) : 0.022;
    return chord.notes.map((midi, i) => ({ midi, at: i * gap, volume: arp ? 0.6 : 0.5 }));
  }
  function promptNotes(q) {
    if (q.kind === 'interval') return intervalNotes(q.low, q.answer, q.dir);
    if (q.kind === 'chord') return chordNotes(q.chord, q.arp);
    const gap = cfg.slower ? 1.2 : 0.8;
    return q.notes.map((midi, i) => ({ midi, at: i * gap, volume: 0.8, length: i === q.notes.length - 1 ? 1.1 : gap }));
  }
  function playPrompt() {
    const q = S.q;
    if (!q) return;
    const notes = promptNotes(q);
    if (q.kind !== 'echo') { play(notes); return; }
    // The microphone ignores everything until 1.2 s after the last note starts.
    const lastAt = notes[notes.length - 1].at;
    const shut = () => { gateUntil = Math.max(gateUntil, performance.now() + (lastAt + 1.2) * 1000); };
    shut();
    resetTrack();
    play(notes).then(ok => { if (ok && S.q === q) shut(); });
  }

  // ---- Flow ----
  async function start() {
    if (S.phase !== 'ready' && S.phase !== 'result') return;
    clearAdvance();
    S.note = '';
    S.result = null;
    const token = ++startToken;
    if (cfg.exercise === 'echo' && !S.tap && micState !== 'on') {
      play([{ midi: 60, at: 0, volume: 0, length: 0.05 }]); // wakes the sound up while we still have the tap
      S.phase = 'starting';
      render('starting');
      const ok = await startMic();
      if (dead || token !== startToken) return;
      if (!ok) {
        S.tap = true;
        S.phase = 'ready';
        render('start');
        announce(`${micMessage} For now, tap the note names.`);
        return;
      }
    }
    S.test = S.mode === 'test' ? { n: 0, right: 0 } : null;
    newQuestion();
  }
  function newQuestion() {
    clearAdvance();
    stopTick();
    S.q = makeQuestion();
    S.q.replaysLeft = REPLAYS;
    S.phase = 'asking';
    S.note = '';
    lastCaught = null;
    heardUntil = 0;
    render('first');
    playPrompt();
    if (S.test) announce(`Question ${S.test.n + 1} of ${TEST_LENGTH}.`);
    if (S.q.kind === 'echo' && !S.tap) startTick();
  }
  function replay() {
    const q = S.q;
    if (!q || (S.phase !== 'asking' && S.phase !== 'answered')) return;
    if (S.phase === 'asking' && S.test) {
      if (q.replaysLeft <= 0) { announce('No replays left for this question.'); return; }
      q.replaysLeft--;
      if (refs.replay) {
        refs.replay.textContent = `Play again (${q.replaysLeft} left)`;
        if (q.replaysLeft <= 0) refs.replay.setAttribute('aria-disabled', 'true');
      }
    }
    clearAdvance();
    playPrompt();
  }
  function finish(right, misses, hits) {
    const q = S.q;
    stopTick();
    q.right = right;
    S.phase = 'answered';
    if (right) call(() => api.reward({ source: 'ear', skill: 'ear', xp: 2, cap: 60, metric: 'n.ear', amount: 1, quiet: true }));
    if (S.test) {
      S.test.n++;
      if (right) S.test.right++;
      if (S.test.n >= TEST_LENGTH) saveTest();
    } else {
      const st = stat();
      st.total++;
      if (right) st.right++;
      for (const it of misses) st.weights.set(it, Math.min(5, (st.weights.get(it) || 1) + 2));
      for (const it of hits) st.weights.set(it, Math.max(1, (st.weights.get(it) || 1) - 1));
    }
    render('next');
    announce(right ? q.feedback : `${q.feedback} ${q.tip}`);
    if (right && cfg.autoNext) advanceTimer = setTimeout(goNext, 1500);
  }
  function saveTest() {
    const ex = cfg.exercise, n = curLevel(), score = S.test.right, id = `ear.${ex}.L${n}`;
    const before = num(call(() => api.best(id), 0)); // read fresh: another device may have saved since
    const newlyPassed = before < PASS_MARK && score >= PASS_MARK;
    const newBest = score > 0 && !!call(() => api.record(id, score), false);
    if (newlyPassed) {
      call(() => api.record(`ear.${ex}.level`, n));
      call(() => api.reward({ source: 'earlevel', skill: 'ear', xp: 25, cap: 75, metric: 'n.earlevel', amount: 1, label: `Ear trainer: ${EX[ex].label} level ${n} passed` }));
    }
    bests.clear();
    S.result = { ex, n, score, before, passed: score >= PASS_MARK, newlyPassed, newBest };
  }
  function goNext() {
    if (S.phase !== 'answered') return;
    clearAdvance();
    if (S.test && S.test.n >= TEST_LENGTH) { showResult(); return; }
    newQuestion();
  }
  function showResult() {
    stopTick();
    stopSound();
    stopMic();
    S.phase = 'result';
    S.q = null;
    S.test = null;
    render('result');
    const r = S.result;
    announce(`${r.score} out of ${TEST_LENGTH}. ${passLine(r)} ${bestLine(r)}`.trim());
  }
  // Stops whatever is running and goes back to the ready screen.
  function stopRun() {
    const abandoned = !!S.test && S.test.n < TEST_LENGTH && (S.phase === 'asking' || S.phase === 'answered');
    startToken++;
    clearAdvance();
    stopTick();
    stopSound();
    stopMic();
    S.phase = 'ready';
    S.q = null;
    S.test = null;
    S.result = null;
    S.note = abandoned ? 'The test stopped, and nothing was saved.' : '';
    if (abandoned) announce('Test stopped. Nothing was saved.');
  }

  // ---- Intervals and chords ----
  function answer(index) {
    const q = S.q;
    if (S.phase !== 'asking' || !q || q.kind === 'echo') return;
    const chosen = q.items[index];
    if (chosen === undefined) return;
    q.chosen = chosen;
    const right = chosen === q.answer;
    if (q.kind === 'interval') {
      q.feedback = right ? `Right: ${IV_NAMES[q.answer]}.` : `It was ${withArticle(IV_NAMES[q.answer])}, not ${withArticle(IV_NAMES[chosen])}.`;
      q.tip = IV_TIPS[q.answer];
      if (!right) confuse(`${IV_NAMES[q.answer]} heard as ${IV_NAMES[chosen]}`);
    } else {
      q.feedback = right ? `Right: ${q.answer}. That was ${q.chord.name}.` : `It was ${q.answer}, not ${chosen}. That was ${q.chord.name}.`;
      q.tip = Q_TIPS[q.answer];
      if (!right) {
        const same = CHORDS.filter(c => c.q === chosen && c.root === q.chord.root);
        q.other = pick(same.length ? same : CHORDS.filter(c => c.q === chosen));
        confuse(`${q.answer} heard as ${chosen}`);
      }
    }
    finish(right, right ? [] : [q.answer], right ? [q.answer] : []);
  }
  function hearBoth() {
    const q = S.q;
    if (S.phase !== 'answered' || !q || q.right || q.kind === 'echo') return;
    clearAdvance();
    let first, second;
    if (q.kind === 'interval') {
      first = intervalNotes(q.low, q.answer, q.dir);
      second = intervalNotes(q.low, q.chosen, q.dir);
    } else {
      first = chordNotes(q.chord, q.arp);
      second = chordNotes(q.other, q.arp);
    }
    const offset = first[first.length - 1].at + 2.2;
    first = first.map(n => ({ ...n, length: Math.min(n.length || 9, offset - n.at - 0.1) }));
    play(first.concat(second.map(n => ({ ...n, at: n.at + offset }))));
  }

  // ---- Play it back ----
  function resetTrack() {
    track = { since: 0, seen: 0, steadyMidi: null, steadySince: 0, steadySeen: 0, steadyDone: false, said: null, saidSeen: 0 };
  }
  function say(text, state) {
    if (refs.feedback) {
      refs.feedback.textContent = text;
      if (state) refs.feedback.dataset.state = state;
      else delete refs.feedback.dataset.state;
    }
    announce(text);
  }
  const tuning = c => (Math.abs(c) < 12 ? '' : `, ${Math.abs(c) < 30 ? 'a little ' : ''}${c > 0 ? 'sharp' : 'flat'}`);
  function frame(f) {
    const q = S.q;
    if (!q || q.kind !== 'echo' || S.tap || S.phase !== 'asking' || !refs.meter) return;
    const now = performance.now();
    const level = Math.min(1, Math.max(0, num(f && f.level)));
    refs.meter.style.width = `${Math.round(Math.sqrt(level) * 100)}%`;
    const freq = f && Number.isFinite(f.freq) && f.freq > 0 ? f.freq : null;
    let midi = null, cents = 0;
    if (freq) {
      const exact = 69 + 12 * Math.log2(freq / 440);
      midi = Math.round(exact);
      cents = (exact - midi) * 100;
      if (midi < 28 || midi > 100) midi = null;
    }
    if (now < gateUntil) { setText(refs.heard, 'Waiting for the notes to finish.'); resetTrack(); return; }
    if (midi !== null) { setText(refs.heard, `Hearing: ${noteFull(midi)}${tuning(cents)}`); heardUntil = now + 400; }
    else if (now > heardUntil) setText(refs.heard, 'Hearing: no clear note yet.');
    detect(midi, cents, now);
  }
  function detect(midi, cents, now) {
    if (!track) resetTrack();
    const q = S.q, t = track, target = q.notes[q.idx];
    // Caught: the target (or its pitch class, with "any octave"), within 40 cents, for 150 ms; dropouts up to 80 ms are fine.
    const isTarget = midi !== null && (midi === target || (cfg.anyOctave && pc(midi) === pc(target)));
    const match = isTarget && Math.abs(cents) <= 40;
    if (match) {
      if (!t.since || now - t.seen > 80) t.since = now;
      t.seen = now;
      if (now - t.since >= 150) { caught(midi); return; }
    } else if (t.since && now - t.seen > 80) t.since = 0;
    if (midi === null) return;
    // A note already reported (or just caught) that is still ringing is not counted again,
    // but the target itself always gets through, so an out-of-tune try right after an octave slip is still explained.
    if (!isTarget && t.said !== null && pc(midi) === pc(t.said) && now - t.saidSeen < 1000) { t.saidSeen = now; return; }
    if (midi !== t.steadyMidi || now - t.steadySeen > 80) { t.steadyMidi = midi; t.steadySince = now; t.steadyDone = false; }
    t.steadySeen = now;
    if (!t.steadyDone && now - t.steadySince >= 250) {
      t.steadyDone = true;
      t.said = midi;
      t.saidSeen = now;
      steady(midi, cents);
    }
  }
  function steady(midi, cents) {
    const q = S.q, target = q.notes[q.idx];
    if (lastCaught !== null && pc(midi) === pc(lastCaught) && Math.abs(midi - lastCaught) <= 12) return;
    if (midi === target || (cfg.anyOctave && pc(midi) === pc(target))) {
      say(`Right note, but ${cents > 0 ? 'sharp' : 'flat'}. Check your tuning.`, 'wrong');
      return;
    }
    q.wrongs++;
    if (pc(midi) === pc(target)) say(octaveMessage(midi, target), 'wrong');
    else {
      say(`Not quite: that was ${noteName(midi)}.`, 'wrong');
      confuse(`${noteName(target)} played as ${noteName(midi)}`);
    }
    if (!S.test && q.wrongs >= 2 && !q.hint) showHint();
  }
  function caught(midi) {
    const q = S.q, target = q.notes[q.idx];
    q.caught[q.idx] = midi;
    q.idx++;
    q.wrongs = 0;
    lastCaught = midi;
    resetTrack();
    track.said = midi;
    track.saidSeen = performance.now();
    const octave = midi !== target ? ` ${octaveMessage(midi, target)}` : '';
    if (q.idx >= q.notes.length) { finishEcho(!q.late, q.late ? 'late' : 'right', octave); return; }
    if (refs.slots) refs.slots.innerHTML = slotsHTML(q, false);
    updateHint();
    say(`${noteName(target)} caught. Now note ${q.idx + 1}.${octave}`, 'right');
  }
  function startTick() {
    stopTick();
    let last = performance.now();
    tickTimer = setInterval(() => {
      const q = S.q, now = performance.now();
      const dt = Math.min(250, now - last);
      last = now;
      if (dead || !q || q.kind !== 'echo' || S.tap || S.phase !== 'asking') return;
      if (micState === 'on' && now >= gateUntil) q.listenMs += dt; // only time spent listening counts
      if (q.listenMs >= ECHO_LIMIT_MS && !q.late) {
        if (S.test) { finishEcho(false, 'time'); return; }
        q.late = true;
        q.lateIdx = q.idx;
        if (!q.hint) showHint();
      }
      let text;
      if (now < gateUntil) text = 'Listen first.';
      else {
        text = q.notes.length > 1 ? `Your turn: play note ${q.idx + 1} of ${q.notes.length}.` : 'Your turn: play the note.';
        if (S.test) {
          const s = Math.max(0, Math.ceil((ECHO_LIMIT_MS - q.listenMs) / 1000));
          text += ` ${s} ${s === 1 ? 'second' : 'seconds'} left.`;
        }
      }
      setText(refs.status, text);
    }, 100);
  }
  function showHint() {
    const q = S.q;
    if (!q || S.test || !refs.hint) return;
    q.hint = true;
    updateHint();
    announce(`Hint: ${hintText(q)}`);
  }
  function updateHint() {
    const q = S.q;
    if (!q || !refs.hint) return;
    refs.hint.hidden = !q.hint;
    setText(refs.hinttext, hintText(q));
  }
  function finishEcho(right, reason, extra = '') {
    const q = S.q, names = sequence(q.notes);
    if (right) q.feedback = `Right: ${names}.${extra}`;
    else if (reason === 'late') q.feedback = `All caught, but after 20 seconds, so this one will come back.${extra}`;
    else if (reason === 'time') q.feedback = `Time is up. It was ${names}.`;
    else if (reason === 'showme') q.feedback = `Here it is: ${names}. This one will come back.`;
    else {
      const wrong = NAMES[q.tapWrong];
      q.feedback = q.notes.length === 1 ? `It was ${names}, not ${wrong}.` : `It was ${names}. Note ${q.idx + 1} was ${noteName(q.notes[q.idx])}, not ${wrong}.`;
    }
    q.tip = `${q.notes.map(where).join('. ')}.`;
    const from = right ? q.notes.length : reason === 'late' ? q.lateIdx : q.idx;
    const misses = reason === 'tap' ? [q.notes[q.idx]] : q.notes.slice(from);
    finish(right, misses, q.notes.slice(0, from));
  }
  function showMe() {
    const q = S.q;
    if (S.phase !== 'asking' || !q || q.kind !== 'echo' || S.test) return;
    finishEcho(false, 'showme');
    playPrompt();
    const notes = promptNotes(q);
    clearAdvance();
    advanceTimer = setTimeout(goNext, (notes[notes.length - 1].at + 1.1) * 1000 + 1500);
  }
  function tapNote(index) {
    const q = S.q;
    if (S.phase !== 'asking' || !q || q.kind !== 'echo' || !S.tap) return;
    const target = q.notes[q.idx];
    if (pc(target) !== index) {
      q.tapWrong = index;
      confuse(`${noteName(target)} tapped as ${NAMES[index]}`);
      finishEcho(false, 'tap');
      return;
    }
    q.caught[q.idx] = target;
    q.idx++;
    if (q.idx >= q.notes.length) { finishEcho(true, 'right'); return; }
    if (refs.slots) refs.slots.innerHTML = slotsHTML(q, false);
    say(`${noteName(target)}, right. Now note ${q.idx + 1}.`, 'right');
  }

  // ---- Events ----
  function onClick(e) {
    const btn = e.target instanceof Element ? e.target.closest('button[data-act]') : null;
    if (!btn || !root.contains(btn) || btn.disabled) return;
    const act = btn.dataset.act;
    if (btn.getAttribute('aria-disabled') === 'true') {
      if (act === 'replay') announce('No replays left for this question.');
      return;
    }
    if (act === 'ex' && btn.dataset.ex !== cfg.exercise) {
      stopRun();
      cfg.exercise = btn.dataset.ex;
      save();
      render();
    } else if (act === 'mode' && btn.dataset.mode !== S.mode) {
      stopRun();
      S.mode = btn.dataset.mode;
      render();
    } else if (act === 'input') {
      const tapMode = btn.dataset.input === 'tap';
      if (tapMode === S.tap) return;
      if (S.phase === 'starting') { startToken++; stopMic(); S.phase = 'ready'; }
      S.tap = tapMode;
      render('input');
    } else if (act === 'start') start();
    else if (act === 'answer') answer(Number(btn.dataset.value));
    else if (act === 'tap') tapNote(Number(btn.dataset.value));
    else if (act === 'replay') replay();
    else if (act === 'next') goNext();
    else if (act === 'both') hearBoth();
    else if (act === 'showme') showMe();
    else if (act === 'again' || act === 'practise') {
      S.mode = act === 'again' ? 'test' : 'practice';
      start();
    } else if (act === 'nextlevel') {
      const n = Math.min((S.result ? S.result.n : curLevel()) + 1, EX[cfg.exercise].levels);
      stopRun();
      cfg.level[cfg.exercise] = n;
      S.mode = 'practice';
      save();
      render('start');
      announce(`Level ${n}: ${levelAbout(cfg.exercise, n)}`);
    }
  }
  function onChange(e) {
    const t = e.target;
    if (t === top.level) {
      const n = Number(t.value);
      if (!Number.isInteger(n) || n === curLevel()) return;
      stopRun();
      cfg.level[cfg.exercise] = n;
      save();
      render();
    } else if (t instanceof HTMLInputElement && Object.hasOwn(FLAGS, t.dataset.set || '')) {
      cfg[t.dataset.set] = t.checked;
      save();
    }
  }
  function onKey(e) {
    if (dead || e.defaultPrevented || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target instanceof Element ? e.target : null;
    if (t && t.closest('input, select, textarea, summary, a, [contenteditable]:not([contenteditable="false"])')) return;
    const key = e.key;
    if ((key === 'Enter' || key === ' ') && t && t.closest('button')) return; // the focused button handles these
    if (key === 'r' || key === 'R') {
      if (S.phase === 'asking' || S.phase === 'answered') { e.preventDefault(); replay(); }
      return;
    }
    if (key === 'n' || key === 'N' || key === 'Enter') {
      if (S.phase === 'answered') { e.preventDefault(); goNext(); }
      return;
    }
    if (S.phase !== 'asking') return;
    let i = KEYS.indexOf(key);
    if (i < 0 && !e.shiftKey) { // layouts where the digits need Shift, such as AZERTY
      const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code || '');
      if (m) i = m[1] === '0' ? 9 : Number(m[1]) - 1;
      else if (e.code === 'Minus') i = 10;
      else if (e.code === 'Equal') i = 11;
    }
    if (i < 0) return;
    const b = top.stage.querySelector(`.answer[data-value="${i}"]:not(:disabled)`);
    if (b) { e.preventDefault(); b.click(); }
  }

  document.addEventListener('keydown', onKey);
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  render();

  return function cleanup() {
    if (dead) return;
    dead = true;
    startToken++;
    clearAdvance();
    stopTick();
    stopSound();
    stopMic();
    document.removeEventListener('keydown', onKey);
    root.removeEventListener('click', onClick);
    root.removeEventListener('change', onChange);
    root.innerHTML = '';
  };
}

// A Play it back phrase for levels 3 to 5. Never the same note twice in a row.
function phrase(level) {
  if (level === 3) {
    const a = pick(NATURALS);
    return [a, pick(NATURALS.filter(m => m !== a && Math.abs(m - a) <= 7))];
  }
  if (level === 4) {
    let i = rand(NATURALS.length);
    const out = [NATURALS[i]];
    while (out.length < 3) {
      i = pick([i - 2, i - 1, i + 1, i + 2].filter(j => j >= 0 && j < NATURALS.length));
      out.push(NATURALS[i]);
    }
    return out;
  }
  let m = pick(FIRST_POSITION);
  const out = [m];
  while (out.length < 3) {
    m = pick(FIRST_POSITION.filter(x => x !== m && Math.abs(x - m) <= 7));
    out.push(m);
  }
  return out;
}
