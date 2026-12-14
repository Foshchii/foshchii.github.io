// The duel (#duel): a quick fight with a boss, won by reading the staff. Each right answer
// strikes the boss, and every third right answer in a row is a critical hit that strikes twice.
// Each wrong answer lets the boss strike back and costs one of your hearts. The questions come
// from the reading trainer (reading.js) and grow with the chapter: note names first, then frets,
// durations and key signatures. academy.js mounts it into the [data-tool="duel"] card that
// views.js draws, with the arena already in it, and passes `api` (see academy.js, toolApi).
import { bell, cajon, context, pluck, strum } from "./audio.js";
import { newQuestion, soundingMidi } from "./reading.js";
import { escapeHtml, toolSettings } from "./tool-kit.js";

export const duelRules = { health: 6, hearts: 3, combo: 3, win: 15, winsPerDay: 3 };

// What a chapter's boss asks. Chapter 13 is the friendly spar with the dragon.
export function duelDeck(number) {
  const modes = ["notes", ...(number >= 2 ? ["frets"] : []), ...(number >= 3 ? ["rhythm"] : []), ...(number >= 6 ? ["keys"] : [])];
  const levels = number <= 1 ? ["open"] : number <= 3 ? ["open", "treble"] : ["treble", "bass"];
  return { modes, levels };
}

const pick = list => list[Math.floor(Math.random() * list.length)];
const pause = { hit: 1100, end: 900 };

export function mountDuel(root, api) {
  if (!root) return () => {};
  const stage = root.querySelector("[data-duel-stage]");
  const foe = {
    id: root.dataset.foe, name: root.dataset.name, number: Number(root.dataset.number) || 1,
    skill: root.dataset.skill || "reading", skillName: root.dataset.skillName || "Reading", back: root.dataset.back || "#hero",
    dragon: root.dataset.foe === "dragon"
  };
  const deck = duelDeck(foe.number);
  const saved = toolSettings("duel", { sound: true });
  const s = saved.value;
  let fight = null;     // { health, hearts, combo, right, asked, question, mode, answered, over }
  let timer = 0;
  let dead = false;

  // The hearts and the boss's health sit over the arena, at the top of the picture.
  (stage ?? root).insertAdjacentHTML("beforeend", `<div class="duel-bars" data-duel-bars></div>`);
  root.insertAdjacentHTML("beforeend", `<div class="duel-play" data-duel-play></div>`);
  root.querySelector(".duel-needs-js")?.remove();
  const bars = root.querySelector("[data-duel-bars]");
  const play = root.querySelector("[data-duel-play]");

  // ---------------------------------------------------------------- sound
  async function sound(kind, question) {
    if (!s.sound) return;
    try {
      const ctx = await context();
      const at = ctx.currentTime + .03;
      if (kind === "hit" || kind === "crit") {
        const pitch = /^[A-G][#b]?\d$/.test(question?.key ?? "") ? soundingMidi(question.key) : null;
        if (pitch) { pluck(ctx, pitch, at, { volume: .8 }); pluck(ctx, pitch + 12, at + .09, { volume: .6 }); }
        else strum(ctx, [48, 52, 55, 60, 64], at);
        if (kind === "crit") { strum(ctx, [52, 59, 64, 68, 71, 76], at + .22, { volume: .6 }); bell(ctx, at + .3, { volume: .25 }); }
      }
      if (kind === "miss") { cajon(ctx, at); pluck(ctx, 41, at + .02, { volume: .5, length: .18 }); }
      if (kind === "won") { [48, 52, 55, 60, 64, 67, 72].forEach((midi, i) => pluck(ctx, midi, at + i * .09, { volume: .7 })); bell(ctx, at + .7, { volume: .35 }); }
      if (kind === "lost") [59, 55, 52, 47].forEach((midi, i) => pluck(ctx, midi, at + i * .22, { volume: .6, length: .3 }));
    } catch { /* no sound on this device: the duel works without it */ }
  }

  // ---------------------------------------------------------------- drawing
  function effect(name) {
    if (!stage) return;
    stage.classList.remove("is-hit", "is-crit", "is-struck");
    void stage.offsetWidth;   // start the animation again
    if (name) stage.classList.add(name);
  }

  function drawBars(broke = false) {
    const health = fight?.health ?? duelRules.health, hearts = fight?.hearts ?? duelRules.hearts, combo = fight?.combo ?? 0;
    bars.innerHTML = `<div class="duel-side">
        <p class="duel-label">You</p>
        <p class="duel-hearts" role="img" aria-label="${hearts} of ${duelRules.hearts} hearts">${Array.from({ length: duelRules.hearts }, (_, i) =>
          `<svg class="duel-heart${i < hearts ? "" : " is-lost"}${broke && i === hearts ? " is-breaking" : ""}" viewBox="0 0 24 22" aria-hidden="true" focusable="false"><path d="M12 21C5 15.5 1 11.6 1 7A5.5 5.5 0 0 1 12 4.3A5.5 5.5 0 0 1 23 7C23 11.6 19 15.5 12 21Z"/></svg>`).join("")}</p>
        <p class="duel-combo">${fight && !fight.over && combo ? combo % duelRules.combo === duelRules.combo - 1 ? "Next: a critical hit" : `${combo} in a row` : ""}</p>
      </div>
      <div class="duel-side duel-side--foe">
        <p class="duel-label">${escapeHtml(foe.name)}</p>
        <div class="hp" role="meter" aria-label="${escapeHtml(foe.name)}: health in this duel" aria-valuemin="0" aria-valuemax="${duelRules.health}" aria-valuenow="${health}" aria-valuetext="${health} of ${duelRules.health}" style="--hp:${(health / duelRules.health * 100).toFixed(1)}%;--segments:${duelRules.health}"><span></span></div>
        <p class="meta">${health} of ${duelRules.health}</p>
      </div>`;
  }

  function soundToggle() {
    return `<label class="check-row duel-sound"><input type="checkbox" class="check" data-duel-sound${s.sound ? " checked" : ""}><span>Sound</span></label>`;
  }

  function drawIntro() {
    fight = null;
    stage?.classList.remove("is-hit", "is-crit", "is-struck", "is-won", "is-lost");
    drawBars();
    const what = ["note names", ...(deck.modes.includes("frets") ? ["where to play a note"] : []), ...(deck.modes.includes("rhythm") ? ["note durations"] : []), ...(deck.modes.includes("keys") ? ["key signatures"] : [])];
    const list = what.length > 1 ? `${what.slice(0, -1).join(", ")} and ${what.at(-1)}` : what[0];
    play.innerHTML = `<h2 class="duel-heading" tabindex="-1">${foe.dragon ? `${escapeHtml(foe.name)} wants a friendly spar` : `${escapeHtml(foe.name)} blocks the road`}</h2>
      <p>Answer the staff’s questions about ${list}. Each right answer strikes; three in a row is a critical hit that strikes twice. Each mistake costs a heart. Six strikes win the duel.</p>
      <div class="actions"><button type="button" class="btn" data-duel-start>Start the duel</button>${soundToggle()}</div>`;
  }

  function nextQuestion() {
    const mode = pick(deck.modes);
    const level = pick(deck.levels);
    const previous = fight.mode === mode ? fight.question?.key : undefined;
    fight.mode = mode;
    fight.question = newQuestion(mode, level, previous);
    fight.answered = null;
    fight.asked++;
    drawQuestion();
    play.querySelector(".quiz-prompt")?.focus({ preventScroll: true });
  }

  function drawQuestion() {
    const { question, answered } = fight;
    const right = answered && question.correct.includes(answered);
    play.innerHTML = `<div class="quiz duel-quiz">
      <h2 class="quiz-prompt" tabindex="-1"><span class="duel-round">Round ${fight.asked}</span>${question.prompt}</h2>${question.html}
      <div class="answer-options${question.answers.every(option => option.length <= 3) ? " answer-options--short" : ""}" role="group" aria-label="Answers">${question.answers.map((option, index) => {
        const mark = answered && question.correct.includes(option) ? ' data-correct="true"' : answered === option ? ' data-wrong="true"' : "";
        return `<button type="button" class="answer" data-duel-answer="${index}"${answered ? " disabled" : ""}${mark}><kbd aria-hidden="true">${index + 1}</kbd>${escapeHtml(option)}</button>`;
      }).join("")}</div>
      <p class="quiz-feedback duel-feedback">${answered ? feedback(right) : ""}</p>
      ${answered && !right && !fight.over ? `<div class="actions"><button type="button" class="btn" data-duel-next>Next question</button></div>` : ""}
      <p class="meta keys-hint">On a keyboard, press the number beside an answer.</p>
    </div>`;
  }

  function feedback(right) {
    const { question } = fight;
    if (right) return fight.lastCrit ? `Critical hit! ${escapeHtml(foe.name)} takes two strikes.` : `A hit! ${escapeHtml(foe.name)} reels back.`;
    return `${escapeHtml(foe.name)} strikes back. The answer was ${escapeHtml(question.correct[0])}.${question.explanation ? ` <span class="meta">${escapeHtml(question.explanation)}</span>` : ""}`;
  }

  // ---------------------------------------------------------------- the fight
  function start() {
    stage?.classList.remove("is-won", "is-lost");
    // The arena and the question together fill the screen while the duel lasts.
    // On a phone the header scrolls away; on a wide screen it stays on top of the page.
    const header = document.querySelector(".site-header");
    const covered = header && getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().bottom : 0;
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - covered - 10, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    fight = { health: duelRules.health, hearts: duelRules.hearts, combo: 0, right: 0, asked: 0, question: null, mode: null, answered: null, over: false, lastCrit: false };
    drawBars();
    nextQuestion();
    api.announce(`The duel begins. ${foe.name} has ${duelRules.health} health; you have ${duelRules.hearts} hearts.`);
  }

  function answer(index) {
    if (!fight || fight.answered || fight.over) return;
    const option = fight.question.answers[index];
    if (option === undefined) return;
    fight.answered = option;
    const right = fight.question.correct.includes(option);
    if (right) {
      fight.combo++;
      fight.right++;
      fight.lastCrit = fight.combo % duelRules.combo === 0;
      fight.health = Math.max(0, fight.health - (fight.lastCrit ? 2 : 1));
      api.reward({ source: "reading", skill: "reading", xp: 2, cap: 40, metric: "n.reading", quiet: true });
      effect(fight.lastCrit ? "is-crit" : "is-hit");
      sound(fight.lastCrit ? "crit" : "hit", fight.question);
      if (!fight.health) fight.over = true;
      api.announce(`${fight.lastCrit ? "Critical hit" : "A hit"}. ${foe.name}: ${fight.health} of ${duelRules.health} left.`);
    } else {
      fight.combo = 0;
      fight.lastCrit = false;
      fight.hearts--;
      effect("is-struck");
      sound("miss");
      if (!fight.hearts) fight.over = true;
      api.announce(`${foe.name} strikes back. The answer was ${fight.question.correct[0]}. ${fight.hearts} of ${duelRules.hearts} hearts left.`);
    }
    drawBars(!right);
    drawQuestion();
    if (fight.over) timer = setTimeout(() => finish(right), pause.end);
    else if (right) timer = setTimeout(nextQuestion, pause.hit);
    else play.querySelector("[data-duel-next]")?.focus({ preventScroll: true });
  }

  function finish(won) {
    const { question, hearts } = fight;
    stage?.classList.remove("is-hit", "is-crit", "is-struck");
    stage?.classList.add(won ? "is-won" : "is-lost");
    sound(won ? "won" : "lost");
    let earned = 0;
    if (won) {
      earned = api.reward({ source: "duel", skill: foe.skill, xp: duelRules.win, cap: duelRules.win * duelRules.winsPerDay, metric: "n.duelwin", label: foe.dragon ? "Spar won" : "Duel won" });
      if (!foe.dragon) api.record?.(`duel.${foe.id}`, hearts);
    }
    const flawless = won && hearts === duelRules.hearts;
    const title = won
      ? foe.dragon ? `${escapeHtml(foe.name)} bows, laughing a puff of warm smoke` : `Victory! ${escapeHtml(foe.name)} flees`
      : `${escapeHtml(foe.name)} wins this round`;
    const lines = won
      ? [
          `${fight.right} right out of ${fight.asked}${flawless ? ", and not a heart lost: a flawless duel" : ""}.`,
          earned ? `+${earned} XP for ${escapeHtml(foe.skillName)}, and every right answer earned reading XP too.` : `Duels have earned all the XP they can today (${duelRules.winsPerDay} wins a day). The right answers still count for reading.`,
          foe.dragon ? "Come back for another spar whenever you like." : "A duel is a skirmish: the boss returns until you pass the module’s assessment. That is the blow that frees the land."
        ]
      : [
          `The last answer was ${escapeHtml(question.correct[0])}.${question.explanation ? ` ${escapeHtml(question.explanation)}` : ""}`,
          `You struck ${fight.right} ${fight.right === 1 ? "time" : "times"}, and each right answer earned reading XP. Look over the notes you missed, then try again.`
        ];
    play.innerHTML = `<div class="duel-end is-${won ? "won" : "lost"}">
      <h2 class="duel-heading" tabindex="-1">${title}</h2>
      ${lines.map(line => `<p>${line}</p>`).join("")}
      <div class="actions"><button type="button" class="btn" data-duel-start>${won ? "Duel again" : "Try again"}</button><a class="btn btn--ghost" href="${escapeHtml(foe.back)}">${foe.dragon ? "Back to your hero" : "Back to the module"}</a>${soundToggle()}</div>
    </div>`;
    fight.over = true;
    drawBars();
    play.querySelector(".duel-heading")?.focus({ preventScroll: true });
    api.announce(won ? `Victory over ${foe.name}.${earned ? ` Plus ${earned} XP.` : ""}` : `${foe.name} wins this round. Try again.`);
  }

  // ---------------------------------------------------------------- input
  function onClick(event) {
    const target = event.target.closest("button");
    if (!target || !root.contains(target)) return;
    if (target.matches("[data-duel-start]")) { clearTimeout(timer); start(); }
    else if (target.matches("[data-duel-answer]")) answer(Number(target.dataset.duelAnswer));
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
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    document.removeEventListener("keydown", onKey);
  };
}
