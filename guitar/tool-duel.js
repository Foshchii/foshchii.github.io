// The duel (#duel): a quick fight with a boss, won by reading the staff. Each right answer
// strikes the boss, and every third right answer in a row is a critical hit that strikes twice.
// Each wrong answer lets the boss strike back and costs one of your hearts. At half health the
// boss flies into a rage, and from then on each strike it lands heals it too. The questions come
// from the reading trainer (reading.js) and grow with the chapter: note names first, then frets,
// durations and key signatures.
// - The boss talks (tale.js, voices): a taunt, gloats, a rage line and last words, in a speech
//   bubble over the picture (a caption under it on a phone).
// - The bard's gear brings powers, each usable once a duel (duelPowers): Second wind at level 4,
//   Clear sight at 6 and Power chord at 8.
// - A win earns stars, one for each heart left. The best win against each boss is kept as the
//   record duel.<module> (duel.dragon for the spar), and the map shows its stars.
// academy.js mounts it into the [data-tool="duel"] card that views.js draws, with the arena
// already in it, and passes `api` (see academy.js, toolApi).
import { bell, cajon, context, pluck, strum } from "./audio.js";
import { newQuestion, soundingMidi } from "./reading.js";
import { starsArt, voiceOf } from "./tale.js";
import { escapeHtml, toolSettings } from "./tool-kit.js";

export const duelRules = { health: 6, hearts: 3, combo: 3, win: 15, winsPerDay: 3 };

// The powers, each from a piece of the bard's gear (tale.js, gear).
export const duelPowers = [
  { id: "wind", level: 4, gear: "leather boots", name: "Second wind", text: "Win back a lost heart." },
  { id: "sight", level: 6, gear: "feathered hat", name: "Clear sight", text: "Clear away all but two answers, one of them right." },
  { id: "chord", level: 8, gear: "rosewood guitar", name: "Power chord", text: "Make your next right answer a critical hit." }
];
const lowerFirst = text => text.charAt(0).toLowerCase() + text.slice(1);
const powerShapes = {
  wind: `<path d="M12 21C5 15.5 1 11.6 1 7A5.5 5.5 0 0 1 12 4.3A5.5 5.5 0 0 1 23 7C23 11.6 19 15.5 12 21Z"/><path d="M12 8.5V15.5M8.5 12H15.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  sight: `<path d="M1.5 12C4.6 6.6 8.2 4.2 12 4.2S19.4 6.6 22.5 12C19.4 17.4 15.8 19.8 12 19.8S4.6 17.4 1.5 12Z"/><circle cx="12" cy="12" r="4.4" fill="#fff"/><circle cx="12" cy="12" r="2.2"/>`,
  chord: `<path d="M13.5 1.5L4 13.6H10.6L9.4 22.5L20 9.6H13.2Z"/>`
};
export const powerIcon = id => `<svg class="duel-power-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${powerShapes[id]}</svg>`;

// What a chapter's boss asks. Chapter 13 is the friendly spar with the dragon.
export function duelDeck(number) {
  const modes = ["notes", ...(number >= 2 ? ["frets"] : []), ...(number >= 3 ? ["rhythm"] : []), ...(number >= 6 ? ["keys"] : [])];
  const levels = number <= 1 ? ["open"] : number <= 3 ? ["open", "treble"] : ["treble", "bass"];
  return { modes, levels };
}

const pick = list => list[Math.floor(Math.random() * list.length)];
const pause = { hit: 1100, end: 900, gloat: 650, rage: 950, stay: 3400 };
const effects = ["is-hit", "is-crit", "is-struck", "is-wind", "is-sight", "is-chord"];
const starWords = ["No stars", "One star", "Two stars", "Three stars"];

export function mountDuel(root, api) {
  if (!root) return () => {};
  const stage = root.querySelector("[data-duel-stage]");
  const foe = {
    id: root.dataset.foe, name: root.dataset.name, number: Number(root.dataset.number) || 1,
    skill: root.dataset.skill || "reading", skillName: root.dataset.skillName || "Reading", back: root.dataset.back || "#hero",
    dragon: root.dataset.foe === "dragon", level: Number(root.dataset.level) || 1
  };
  foe.record = `duel.${foe.dragon ? "dragon" : foe.id}`;
  const voice = voiceOf(foe.dragon ? "dragon" : foe.id);
  const owned = duelPowers.filter(power => power.level <= foe.level);
  const deck = duelDeck(foe.number);
  const saved = toolSettings("duel", { sound: true });
  const s = saved.value;
  // { health, hearts, combo, right, asked, question, mode, answered, over, lastCrit, chordHit,
  //   raging, healed, charged, used, faded, note, gloats }
  let fight = null;
  let timer = 0, sayTimer = 0, hideTimer = 0;
  let dead = false;

  // The hearts and the boss's health sit over the arena, at the top of the picture; the boss's
  // words in a bubble over it.
  (stage ?? root).insertAdjacentHTML("beforeend", `<div class="duel-bars" data-duel-bars></div><p class="duel-say" data-duel-say hidden></p>`);
  root.insertAdjacentHTML("beforeend", `<div class="duel-play" data-duel-play></div>`);
  root.querySelector(".duel-needs-js")?.remove();
  const bars = root.querySelector("[data-duel-bars]");
  const bubble = root.querySelector("[data-duel-say]");
  const play = root.querySelector("[data-duel-play]");

  // ---------------------------------------------------------------- sound
  async function sound(kind, { question, stars = 0, delay = 0 } = {}) {
    if (!s.sound) return;
    try {
      const ctx = await context();
      const at = ctx.currentTime + .03 + delay;
      if (kind === "hit" || kind === "crit") {
        const pitch = /^[A-G][#b]?\d$/.test(question?.key ?? "") ? soundingMidi(question.key) : null;
        if (pitch) { pluck(ctx, pitch, at, { volume: .8 }); pluck(ctx, pitch + 12, at + .09, { volume: .6 }); }
        else strum(ctx, [48, 52, 55, 60, 64], at);
        if (kind === "crit") { strum(ctx, [52, 59, 64, 68, 71, 76], at + .22, { volume: .6 }); bell(ctx, at + .3, { volume: .25 }); }
      }
      if (kind === "miss") { cajon(ctx, at); pluck(ctx, 41, at + .02, { volume: .5, length: .18 }); }
      if (kind === "rage") { pluck(ctx, 40, at, { volume: .7, length: .6 }); pluck(ctx, 46, at + .2, { volume: .65, length: .6 }); cajon(ctx, at + .4); cajon(ctx, at + .55, { volume: .7 }); }
      if (kind === "wind") [72, 76, 79, 84].forEach((midi, i) => pluck(ctx, midi, at + i * .07, { volume: .55 }));
      if (kind === "sight") { bell(ctx, at, { volume: .3 }); pluck(ctx, 88, at + .06, { volume: .3 }); }
      if (kind === "chord") strum(ctx, [40, 47, 52, 56, 59, 64], at, { volume: .75 });
      if (kind === "won") {
        [48, 52, 55, 60, 64, 67, 72].forEach((midi, i) => pluck(ctx, midi, at + i * .09, { volume: .7 }));
        bell(ctx, at + .7, { volume: .35 });
        [76, 79, 84].slice(0, stars).forEach((midi, i) => pluck(ctx, midi, at + 1.1 + i * .3, { volume: .6 }));
      }
      if (kind === "lost") [59, 55, 52, 47].forEach((midi, i) => pluck(ctx, midi, at + i * .22, { volume: .6, length: .3 }));
    } catch { /* no sound on this device: the duel works without it */ }
  }

  // ---------------------------------------------------------------- the boss's words
  // stay: how long the bubble stays, in milliseconds; 0 keeps it until the next words.
  function say(text, { delay = 0, stay = 0 } = {}) {
    clearTimeout(sayTimer);
    clearTimeout(hideTimer);
    const show = () => {
      bubble.innerHTML = `<span class="sr-only">${escapeHtml(foe.name)} says: </span>${escapeHtml(text)}`;
      bubble.hidden = false;
      bubble.classList.remove("is-popping");
      void bubble.offsetWidth;   // start the animation again
      bubble.classList.add("is-popping");
      if (stay) hideTimer = setTimeout(hush, stay);
    };
    if (delay) { bubble.hidden = true; sayTimer = setTimeout(show, delay); }
    else show();
  }
  function hush() {
    clearTimeout(sayTimer);
    clearTimeout(hideTimer);
    bubble.hidden = true;
  }

  // ---------------------------------------------------------------- drawing
  function effect(name) {
    if (!stage) return;
    stage.classList.remove(...effects);
    void stage.offsetWidth;   // start the animation again
    if (name) stage.classList.add(name);
  }

  function drawBars({ broke = false, mended = false } = {}) {
    const health = fight?.health ?? duelRules.health, hearts = fight?.hearts ?? duelRules.hearts, combo = fight?.combo ?? 0;
    const playing = fight && !fight.over;
    const streak = !playing ? "" : fight.charged ? "Power chord ready" : !combo ? "" : combo % duelRules.combo === duelRules.combo - 1 ? "Next: a critical hit" : `${combo} in a row`;
    bars.innerHTML = `<div class="duel-side">
        <p class="duel-label">You</p>
        <p class="duel-hearts" role="img" aria-label="${hearts} of ${duelRules.hearts} hearts">${Array.from({ length: duelRules.hearts }, (_, i) =>
          `<svg class="duel-heart${i < hearts ? "" : " is-lost"}${broke && i === hearts ? " is-breaking" : ""}${mended && i === hearts - 1 ? " is-mending" : ""}" viewBox="0 0 24 22" aria-hidden="true" focusable="false"><path d="M12 21C5 15.5 1 11.6 1 7A5.5 5.5 0 0 1 12 4.3A5.5 5.5 0 0 1 23 7C23 11.6 19 15.5 12 21Z"/></svg>`).join("")}</p>
        <p class="duel-combo">${streak}</p>
      </div>
      <div class="duel-side duel-side--foe">
        <p class="duel-label">${escapeHtml(foe.name)}</p>
        <div class="hp" role="meter" aria-label="${escapeHtml(foe.name)}: health in this duel" aria-valuemin="0" aria-valuemax="${duelRules.health}" aria-valuenow="${health}" aria-valuetext="${health} of ${duelRules.health}${playing && fight.raging ? ", enraged" : ""}" style="--hp:${(health / duelRules.health * 100).toFixed(1)}%;--segments:${duelRules.health}"><span></span></div>
        <p class="meta">${health} of ${duelRules.health}${playing && fight.raging ? ` <span class="duel-rage-tag">Enraged</span>` : ""}</p>
      </div>`;
  }

  function soundToggle() {
    return `<label class="check-row duel-sound"><input type="checkbox" class="check" data-duel-sound${s.sound ? " checked" : ""}><span>Sound</span></label>`;
  }

  // The powers you have and the next one to come, for the start of the duel.
  function powersIntro() {
    const coming = duelPowers.find(power => power.level > foe.level);
    const next = coming ? `Level ${coming.level} brings your ${coming.gear}, and with ${coming.gear.endsWith("s") ? "them" : "it"} ${coming.name}: ${lowerFirst(coming.text)}` : "";
    if (!owned.length) return `<p class="duel-power-teaser">${powerIcon(coming.id)}<span>${escapeHtml(next)}</span></p>`;
    return `<div class="duel-power-list"><p class="label">Your powers, once each a duel</p>
      <ul>${owned.map(power => `<li class="duel-power-item duel-power--${power.id}">${powerIcon(power.id)}<span><strong>${power.name}</strong> ${escapeHtml(power.text)}</span></li>`).join("")}</ul>
      ${next ? `<p class="meta">${escapeHtml(next)}</p>` : ""}</div>`;
  }

  function drawIntro() {
    fight = null;
    stage?.classList.remove(...effects, "is-won", "is-lost", "is-raging", "is-charged");
    drawBars();
    const what = ["note names", ...(deck.modes.includes("frets") ? ["where to play a note"] : []), ...(deck.modes.includes("rhythm") ? ["note durations"] : []), ...(deck.modes.includes("keys") ? ["key signatures"] : [])];
    const list = what.length > 1 ? `${what.slice(0, -1).join(", ")} and ${what.at(-1)}` : what[0];
    const best = api.best?.(foe.record) ?? 0;
    play.innerHTML = `<h2 class="duel-heading" tabindex="-1">${foe.dragon ? `${escapeHtml(foe.name)} wants a friendly spar` : `${escapeHtml(foe.name)} blocks the road`}</h2>
      <p>Answer the staff’s questions about ${list}. Each right answer strikes; three in a row is a critical hit that strikes twice. Each mistake costs a heart, and once ${escapeHtml(foe.name)} is down to half health it flies into a rage: then each mistake heals it too. Six strikes win the duel, and each heart left is a star.</p>
      ${powersIntro()}
      ${best ? `<p class="duel-best">${starsArt(best)}<span>Your best against ${escapeHtml(foe.name)}: ${starWords[best].toLowerCase()}</span></p>` : ""}
      <div class="actions"><button type="button" class="btn" data-duel-start>Start the duel</button>${soundToggle()}</div>`;
    say(voice.taunt);
  }

  function nextQuestion() {
    const mode = pick(deck.modes);
    const level = pick(deck.levels);
    const previous = fight.mode === mode ? fight.question?.key : undefined;
    fight.mode = mode;
    fight.question = newQuestion(mode, level, previous);
    fight.answered = null;
    fight.faded = new Set();
    fight.note = "";
    fight.asked++;
    drawQuestion();
    play.querySelector(".quiz-prompt")?.focus({ preventScroll: true });
  }

  function powersBar() {
    if (!owned.length || fight.over) return "";
    return `<div class="duel-powers" role="group" aria-label="Powers, once each a duel">${owned.map(power => {
      const used = fight.used.has(power.id);
      const armed = power.id === "chord" && fight.charged;
      return `<button type="button" class="duel-power duel-power--${power.id}${used ? " is-used" : ""}${armed ? " is-armed" : ""}" data-duel-power="${power.id}"${used || fight.answered ? ' aria-disabled="true"' : ""} title="${power.name}: ${escapeHtml(lowerFirst(power.text))}">${powerIcon(power.id)}<span class="duel-power-name">${power.name}</span>${used ? `<span class="sr-only">${armed ? ", ready" : ", used"}</span>` : ""}</button>`;
    }).join("")}</div>`;
  }

  function drawQuestion() {
    const { question, answered, faded } = fight;
    const right = answered && question.correct.includes(answered);
    play.innerHTML = `<div class="quiz duel-quiz">
      <div class="duel-quiz-head"><span class="duel-round" aria-hidden="true">Round ${fight.asked}</span>${powersBar()}</div>
      <h2 class="quiz-prompt" tabindex="-1"><span class="sr-only">Round ${fight.asked}: </span>${question.prompt}</h2>${question.html}
      <div class="answer-options${question.answers.every(option => option.length <= 3) ? " answer-options--short" : ""}" role="group" aria-label="Answers">${question.answers.map((option, index) => {
        const mark = answered && question.correct.includes(option) ? ' data-correct="true"' : answered === option ? ' data-wrong="true"' : "";
        const gone = faded.has(index);
        return `<button type="button" class="answer${gone ? " is-faded" : ""}" data-duel-answer="${index}"${answered || gone ? " disabled" : ""}${mark}><kbd aria-hidden="true">${index + 1}</kbd>${escapeHtml(option)}${gone ? `<span class="sr-only">, cleared away</span>` : ""}</button>`;
      }).join("")}</div>
      <p class="quiz-feedback duel-feedback">${answered ? feedback(right) : fight.note ? `<span class="duel-note">${escapeHtml(fight.note)}</span>` : ""}</p>
      ${answered && !right && !fight.over ? `<div class="actions"><button type="button" class="btn" data-duel-next>Next question</button></div>` : ""}
      <p class="meta keys-hint">On a keyboard, press the number beside an answer.</p>
    </div>`;
  }

  function feedback(right) {
    const { question } = fight;
    if (right) {
      if (fight.chordHit) return `Power chord! A critical hit: ${escapeHtml(foe.name)} takes two strikes.`;
      return fight.lastCrit ? `Critical hit! ${escapeHtml(foe.name)} takes two strikes.` : `A hit! ${escapeHtml(foe.name)} reels back.`;
    }
    return `${escapeHtml(foe.name)} strikes back${fight.healed ? " and heals one health" : ""}. The answer was ${escapeHtml(question.correct[0])}.${question.explanation ? ` <span class="meta">${escapeHtml(question.explanation)}</span>` : ""}`;
  }

  // ---------------------------------------------------------------- the fight
  function start() {
    stage?.classList.remove(...effects, "is-won", "is-lost", "is-raging", "is-charged");
    // The arena and the question together fill the screen while the duel lasts.
    // On a phone the header scrolls away; on a wide screen it stays on top of the page.
    const header = document.querySelector(".site-header");
    const covered = header && getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().bottom : 0;
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - covered - 10, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    fight = { health: duelRules.health, hearts: duelRules.hearts, combo: 0, right: 0, asked: 0, question: null, mode: null, answered: null, over: false,
      lastCrit: false, chordHit: false, raging: false, healed: false, charged: false, used: new Set(), faded: new Set(), note: "", gloats: 0 };
    drawBars();
    nextQuestion();
    say(voice.taunt, { stay: pause.stay });
    api.announce(`The duel begins. ${foe.name}: “${voice.taunt}” It has ${duelRules.health} health; you have ${duelRules.hearts} hearts.`);
  }

  function answer(index) {
    if (!fight || fight.answered || fight.over || fight.faded.has(index)) return;
    const option = fight.question.answers[index];
    if (option === undefined) return;
    fight.answered = option;
    fight.note = "";
    const right = fight.question.correct.includes(option);
    let enraged = false;
    hush();
    if (right) {
      fight.combo++;
      fight.right++;
      fight.chordHit = fight.charged;
      fight.lastCrit = fight.charged || fight.combo % duelRules.combo === 0;
      fight.charged = false;
      stage?.classList.remove("is-charged");
      fight.health = Math.max(0, fight.health - (fight.lastCrit ? 2 : 1));
      api.reward({ source: "reading", skill: "reading", xp: 2, cap: 40, metric: "n.reading", quiet: true });
      effect(fight.lastCrit ? "is-crit" : "is-hit");
      sound(fight.lastCrit ? "crit" : "hit", { question: fight.question });
      if (!fight.health) fight.over = true;
      else if (!fight.raging && fight.health <= duelRules.health / 2) enraged = fight.raging = true;
      api.announce(`${fight.chordHit ? "Power chord, a critical hit" : fight.lastCrit ? "Critical hit" : "A hit"}. ${foe.name}: ${fight.health} of ${duelRules.health} left.${enraged ? ` ${foe.name} flies into a rage: “${voice.rage}” From now on each mistake heals it.` : ""}`);
    } else {
      fight.combo = 0;
      fight.lastCrit = fight.chordHit = false;
      fight.hearts--;
      fight.healed = fight.raging && fight.health < duelRules.health;
      if (fight.healed) fight.health++;
      effect("is-struck");
      sound("miss");
      if (!fight.hearts) fight.over = true;
      else say(voice.gloat[fight.gloats++ % voice.gloat.length], { delay: pause.gloat, stay: pause.stay });
      api.announce(`${foe.name} strikes back${fight.healed ? " and heals one health" : ""}. The answer was ${fight.question.correct[0]}. ${fight.hearts} of ${duelRules.hearts} hearts left.`);
    }
    if (enraged) {
      stage?.classList.add("is-raging");
      say(voice.rage, { delay: pause.rage, stay: pause.stay });
      sound("rage", { delay: pause.rage / 1000 });
    }
    drawBars({ broke: !right });
    drawQuestion();
    if (fight.over) timer = setTimeout(() => finish(right), pause.end);
    else if (right) timer = setTimeout(nextQuestion, pause.hit);
    else play.querySelector("[data-duel-next]")?.focus({ preventScroll: true });
  }

  // A power: once a duel, while a question waits for its answer.
  function usePower(id) {
    const power = owned.find(item => item.id === id);
    if (!power || !fight || fight.over || fight.answered) return;
    const tell = text => {
      fight.note = text;
      drawQuestion();
      play.querySelector(`[data-duel-power="${id}"]`)?.focus({ preventScroll: true });
      api.announce(text);
    };
    if (fight.used.has(id)) return tell(id === "chord" && fight.charged ? "Power chord is ready: your next right answer is a critical hit." : `${power.name} is used up in this duel.`);
    if (id === "wind" && fight.hearts >= duelRules.hearts) return tell("Your hearts are full. Keep Second wind for later.");
    if (id === "sight") {
      const { answers, correct } = fight.question;
      const wrong = answers.map((option, index) => index).filter(index => !correct.includes(answers[index]));
      const keep = pick(wrong);
      fight.faded = new Set(wrong.filter(index => index !== keep));
      if (!fight.faded.size) return tell("Only two answers already. Keep Clear sight for later.");
    }
    if (id === "wind") fight.hearts++;
    if (id === "chord") { fight.charged = true; stage?.classList.add("is-charged"); }
    fight.used.add(id);
    effect(`is-${id}`);
    sound(id);
    drawBars({ mended: id === "wind" });
    tell({ wind: `Second wind: one heart back. ${fight.hearts} of ${duelRules.hearts} hearts.`, sight: "Clear sight: only two answers stay.", chord: "Power chord: your next right answer is a critical hit." }[id]);
  }

  function finish(won) {
    const { question, hearts } = fight;
    stage?.classList.remove(...effects, "is-raging", "is-charged");
    stage?.classList.add(won ? "is-won" : "is-lost");
    sound(won ? "won" : "lost", { stars: won ? hearts : 0 });
    let earned = 0, best = 0, better = false;
    if (won) {
      earned = api.reward({ source: "duel", skill: foe.skill, xp: duelRules.win, cap: duelRules.win * duelRules.winsPerDay, metric: "n.duelwin", label: foe.dragon ? "Spar won" : "Duel won" });
      best = api.best?.(foe.record) ?? 0;
      better = Boolean(api.record?.(foe.record, hearts));
    }
    const name = escapeHtml(foe.name);
    const title = won
      ? foe.dragon ? `${name} bows, laughing a puff of warm smoke` : `Victory! ${name} flees`
      : `${name} wins this round`;
    const record = !won ? "" : better ? best ? `A new best against ${name}: you had ${starWords[best].toLowerCase()}.` : `Your first stars against ${name}.` : `Your best against ${name}: ${starWords[Math.max(best, hearts)].toLowerCase()}.`;
    const lines = won
      ? [
          `${fight.right} right out of ${fight.asked}.`,
          earned ? `+${earned} XP for ${escapeHtml(foe.skillName)}, and every right answer earned reading XP too.` : `Duels have earned all the XP they can today (${duelRules.winsPerDay} wins a day). The right answers still count for reading.`,
          foe.dragon ? "Come back for another spar whenever you like." : "A duel is a skirmish: the boss returns until you pass the module’s assessment. That is the blow that frees the land."
        ]
      : [
          `The last answer was ${escapeHtml(question.correct[0])}.${question.explanation ? ` ${escapeHtml(question.explanation)}` : ""}`,
          `You struck ${fight.right} ${fight.right === 1 ? "time" : "times"}, and each right answer earned reading XP. Look over the notes you missed, then try again.`
        ];
    play.innerHTML = `<div class="duel-end is-${won ? "won" : "lost"}">
      <h2 class="duel-heading" tabindex="-1">${title}</h2>
      ${won ? `<div class="duel-result">${starsArt(hearts, { label: `${starWords[hearts]}: ${hearts} of ${duelRules.hearts} hearts left` })}<p><strong>${starWords[hearts]}${better ? `<span class="duel-new-best">New best</span>` : ""}</strong><span>${hearts === duelRules.hearts ? "All three hearts left." : `${starWords[hearts].split(" ")[0]} of three hearts left.`} ${record}</span></p></div>` : ""}
      ${lines.map(line => `<p>${line}</p>`).join("")}
      <div class="actions"><button type="button" class="btn" data-duel-start>${won ? "Duel again" : "Try again"}</button><a class="btn btn--ghost" href="${escapeHtml(foe.back)}">${foe.dragon ? "Back to your hero" : "Back to the module"}</a>${soundToggle()}</div>
    </div>`;
    fight.over = true;
    drawBars();
    say(won ? voice.flee : voice.win);
    play.querySelector(".duel-heading")?.focus({ preventScroll: true });
    api.announce(won
      ? `Victory over ${foe.name}. ${starWords[hearts]}.${better ? " A new best." : ""}${earned ? ` Plus ${earned} XP.` : ""} ${foe.name}: “${voice.flee}”`
      : `${foe.name} wins this round: “${voice.win}” Try again.`);
  }

  // ---------------------------------------------------------------- input
  function onClick(event) {
    const target = event.target.closest("button");
    if (!target || !root.contains(target)) return;
    if (target.matches("[data-duel-start]")) { clearTimeout(timer); start(); }
    else if (target.matches("[data-duel-answer]")) answer(Number(target.dataset.duelAnswer));
    else if (target.matches("[data-duel-power]")) usePower(target.dataset.duelPower);
    else if (target.matches("[data-duel-next]")) nextQuestion();
  }
  function onChange(event) {
    if (!event.target.matches("[data-duel-sound]")) return;
    s.sound = event.target.checked;
    saved.save();
  }
  function onKey(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || !/^[1-9]$/.test(event.key)) return;
    if (event.target.closest?.("input, select, textarea")) return;
    if (!fight || fight.answered || fight.over) return;
    event.preventDefault();
    answer(Number(event.key) - 1);
  }

  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  document.addEventListener("keydown", onKey);
  drawIntro();

  return () => {
    if (dead) return;
    dead = true;
    clearTimeout(timer);
    clearTimeout(sayTimer);
    clearTimeout(hideTimer);
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    document.removeEventListener("keydown", onKey);
  };
}
