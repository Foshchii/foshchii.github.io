// The Guitar Academy's controller: it owns the learner's state, decides which screen to show,
// and reacts to clicks, ticks and typing. What each screen looks like lives in views.js.
import { course } from "./course.js";
import { guidedCoreLessons, guidedDays, guidedTheory } from "./guided-lessons.js";
import { mountGuidedPractice } from "./guided-practice.js";
import {
  addCount, dateKey, deviceName, emptyProgress, loadProgress, mergeProgress, progressKey, readProgress, removeEntry,
  saveProgress, setChoice, setMark, setProfile, setRecord
} from "./progress.js";
import { loadQuiz, quizKey } from "./quiz-store.js";
import { newQuestion } from "./reading.js";
import { claim, rankOf, titleFor } from "./rpg.js";
import { bard, bossArt, bossHealth, dragonArt, dragonOf, gearBetween, landOf, lookString, roman } from "./tale.js";
import { medalArt, rankCrest, roman as rankNumeral } from "./medals.js";
import * as sync from "./sync.js";
import { app, applyUpdate, install, onAppChange, saveEverything, startApp } from "./app.js";
import { context, fanfare, pluck } from "./audio.js";
import { listen } from "./pitch.js";
import { toolSettings } from "./tool-kit.js";
import { mountSession } from "./tool-session.js";
import { mountMetronome } from "./tool-metronome.js";
import { mountTuner } from "./tool-tuner.js";
import { mountChords } from "./tool-chords.js";
import { mountCompas } from "./tool-compas.js";
import { mountRhythm } from "./tool-rhythm.js";
import { mountEar } from "./tool-ear.js";
import { mountDuel } from "./tool-duel.js";
import {
  engaged, heroContext, lessons, level, modules, readingPresets, renderHero, renderImportSummary, renderJournalEntries,
  renderLessonResults, renderModuleBoss, renderModuleStatus, renderQuestBar, renderQuestion, renderRoute, todayPlan, videoInfo
} from "./views.js";

const appRoot = document.querySelector("#app");
const mainElement = document.querySelector("#main");
const announcement = document.querySelector("#announcement");
const toasts = document.querySelector("#toasts");
const banner = document.querySelector("#banner");
const root = document.documentElement;
const themeKey = "guitar-academy.theme";
const soundKey = "guitar-academy.sounds";
const scrollKey = "guitar-academy.scroll";
const installKey = "guitar-academy.install-dismissed";
const themeColors = { light: "#f6f1e8", dark: "#16110d" };
// The date the prerendered home page carries in place of today's (see prerender_guitar.mjs).
const prerenderDate = "0000-00-00";
const device = deviceName();

const state = {
  progress: loadProgress(),
  quiz: loadQuiz(),
  storageOk: true,
  reading: { mode: "notes", level: "open", bars: 2, attempts: 0, correct: 0 },
  question: null,
  answer: undefined,
  theme: "auto",
  sounds: savedSounds(),
  confirmDelete: null,
  confirm: null,
  app,
  sync: null,
  syncReveal: false,
  syncMessage: "",
  joinCode: "",
  installDismissed: readFlag(installKey)
};
state.storageOk = saveProgress(state.progress);
state.question = newQuestion(state.reading.mode, state.reading.level);
let importPending;
let unmountScreen = () => {};

function readFlag(key) {
  try { return Boolean(localStorage.getItem(key)); } catch { return false; }
}

// ---------------------------------------------------------------- saving and announcing

function announce(message) {
  announcement.textContent = "";
  requestAnimationFrame(() => { announcement.textContent = message; });
}

// Save the record, tell sync, then see what the change earned (experience, quests, badges).
// tale: { strike: lesson id } or { victory: module id }, for the story's reactions. origin: the
// control that was tapped, where the experience flies from. Returns the experience the change earned.
function persist(message, reason, tale = {}, origin = null) {
  const found = claim(state.progress, state.quiz, heroContext(viewState()));
  state.storageOk = saveProgress(state.progress);
  if (message) announce(state.storageOk ? message : message + " Browser storage is unavailable. Export a backup to keep these changes.");
  sync.schedule();
  return celebrate(reason, found, tale, origin);
}

// ---------------------------------------------------------------- experience, levels and toasts

let shown = null;   // { total, level } as last shown

function heroNow() {
  return renderHero(viewState());
}

function toast(html, kind = "") {
  if (!toasts) return;
  const item = document.createElement("div");
  item.className = "toast" + (kind ? " toast--" + kind : "");
  item.innerHTML = html;
  toasts.append(item);
  placeToasts();
  // Four at most: when more come at once, plain experience gives way to quests, badges and levels.
  while (toasts.childElementCount > 4) (toasts.querySelector(".toast:not(.toast--badge, .toast--quest)") ?? toasts.firstElementChild).remove();
  setTimeout(() => { item.classList.add("is-leaving"); setTimeout(() => item.remove(), 400); }, kind === "badge" ? 5200 : 3200);
}

// On a phone the toasts sit just above the lesson's quest bar while it is at the foot of the
// screen, however many lines its text takes; elsewhere they keep their place above the tab bar.
function placeToasts() {
  if (!toasts) return;
  const bar = appRoot.querySelector("[data-quest-bar]");
  const box = bar && matchMedia("(max-width: 999.98px)").matches ? bar.getBoundingClientRect() : null;
  toasts.style.bottom = box && box.top > innerHeight / 2 && box.top < innerHeight ? `${Math.ceil(innerHeight - box.top + 10)}px` : "";
}

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const symbol = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

const lookNow = () => state.progress.profile?.look ?? "";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The dialog for a new level or a victory: the picture in a burst of light, the new rank's crest,
// the experience bar filling from empty, the gear that comes with it, and confetti.
function openDialog({ art, kicker, title, name, text, gear = [], rank = null, bar = null }) {
  const dialog = document.querySelector("#level-up");
  if (!dialog?.showModal) { announce(`${title}. ${name}.`); return; }
  dialog.querySelector("[data-level-art]").innerHTML = art;
  dialog.querySelector("[data-level-kicker]").textContent = kicker;
  dialog.querySelector("[data-level-title]").textContent = title;
  const nameLine = dialog.querySelector("[data-level-name]");
  nameLine.textContent = name;
  nameLine.hidden = Boolean(rank);   // a new rank has its own line, with the crest
  dialog.querySelector("[data-level-text]").textContent = text;
  const rankBox = dialog.querySelector("[data-level-rank]");
  if (rankBox) {
    rankBox.innerHTML = rank ? `<span class="level-up-crest" aria-hidden="true">${rankCrest(rank.rank)}</span><span><strong>New rank · ${esc(rank.numeral)}</strong><em>${esc(rank.name)}</em></span>` : "";
    rankBox.hidden = !rank;
  }
  const barBox = dialog.querySelector("[data-level-bar]");
  if (barBox) {
    const width = bar && bar.span ? Math.min(100, bar.into / bar.span * 100) : 0;
    barBox.innerHTML = bar ? `<div class="xpbar xpbar--gold" role="progressbar" aria-label="Experience toward level ${bar.next}" aria-valuemin="0" aria-valuenow="${Math.round(bar.into)}" aria-valuemax="${Math.round(bar.span)}"><span style="width:${reducedMotion() ? width.toFixed(1) : 0}%"></span></div><small><b>${Math.round(bar.into)}</b> of ${Math.round(bar.span)} XP · ${Math.round(bar.span - bar.into)} to level ${bar.next}</small>` : "";
    barBox.hidden = !bar;
    const fill = barBox.querySelector(".xpbar > span");
    if (fill && !reducedMotion()) setTimeout(() => { fill.style.width = width.toFixed(1) + "%"; }, 450);
  }
  const list = dialog.querySelector("[data-level-gear]");
  list.innerHTML = gear.map(item => `<li>${symbol("sparkle")}<span><strong>${esc(item.name)}</strong>${esc(item.text)}</span></li>`).join("");
  list.hidden = !gear.length;
  dialog.classList.toggle("is-ranked", Boolean(rank));
  confetti(dialog.querySelector("[data-confetti]"));
  if (!dialog.open) dialog.showModal();
}

function confetti(box) {
  if (!box) return;
  box.replaceChildren();
  if (reducedMotion()) return;
  const colours = ["#e2b85e", "#f6d68a", "#c8443c", "#fff4d6", "#7fb0d8", "#9ccf8a", "#d97a4a"];
  for (let i = 0; i < 34; i++) {
    const piece = document.createElement("i");
    const r = n => (Math.random() * n).toFixed(2);
    piece.style.cssText = `--x:${r(100)}%;--drift:${(Math.random() * 90 - 45).toFixed(0)}px;--spin:${(Math.random() * 900 - 450).toFixed(0)}deg;--d:${r(.6)}s;--t:${(2 + Math.random() * 1.4).toFixed(2)}s;--c:${colours[i % colours.length]};--w:${5 + Math.round(Math.random() * 4)}px`;
    box.append(piece);
  }
}

function levelDialog(hero, from) {
  const ranked = titleFor(from) !== hero.title;
  const rank = rankOf(hero.level);
  return {
    sound: "level",
    art: bard(hero, lookNow(), { crop: "card", cheer: true }),
    kicker: ranked ? "Rank up" : "Level up", title: `Level ${hero.level}`, name: hero.title,
    rank: ranked ? { rank: rank.rank, name: hero.title, numeral: `${rankNumeral(rank.rank)} of ${rankNumeral(rank.count)}` } : null,
    bar: { into: hero.into, span: hero.span, next: hero.level + 1 },
    text: ranked
      ? rank.next ? `The next rank, ${rank.next.name}, waits at level ${rank.next.level}.` : "This is the highest rank of all."
      : hero.next ? `At level ${hero.next[0]} you become “${hero.next[1]}”.` : "You hold the highest rank of all.",
    gear: gearBetween(from, hero.level)
  };
}

// A boss beaten: the module's assessment was just passed. Null when it was not a victory.
function victoryDialog(hero, moduleId, from) {
  const { list } = hero.chapters;
  const chapter = list.find(item => item.id === moduleId);
  if (!chapter?.boss.defeated) return null;
  const dragon = dragonOf(list);
  const next = hero.chapters.current;
  const levelText = hero.level > from ? ` You reached level ${hero.level}: ${hero.title}.` : "";
  return {
    sound: "victory",
    art: dragon.state === "friend" ? dragonArt("friend") : `<div class="victory-art">${bossArt(chapter)}</div>`,
    kicker: "Victory", title: `${chapter.boss.name} is beaten`, name: `${landOf(chapter.id).name} is free`,
    text: dragon.state === "friend"
      ? `The last servant has fallen, and ${dragon.name} gives back every song. The dragon is your friend now.${levelText}`
      : `A scale falls from ${dragon.name}: ${dragon.scales} of ${dragon.total} left.${next ? ` The road leads on to chapter ${roman(next.number)}: ${landOf(next.id).name}.` : ""}${levelText}`,
    gear: hero.level > from ? gearBetween(from, hero.level) : []
  };
}

// The toast for a lesson ticked in the land where you are: the boss takes a hit.
function strikeToast(hero, lessonId, gained) {
  const chapter = hero.chapters.list.find(item => item.lessons.some(lesson => lesson.id === lessonId));
  if (!chapter || chapter.boss.defeated) return false;
  const health = bossHealth(chapter);
  const last = health.left <= 3;
  toast(`${symbol("target")}<span><strong>Strike</strong>${esc(chapter.boss.name)}: ${last ? "only the final blow is left. Pass the assessment." : `${health.left} of ${health.max} health left`}</span>${gained > 0 ? `<b>+${gained} XP</b>` : ""}`, "strike");
  return true;
}

// Reward sounds, for a change made with a tap, unless they are off or a practice tool, with
// sound of its own, is open. The audio wakes inside the tap, and plays when the reward lands.
function soundFor(origin) {
  if (!origin || state.sounds === "off" || appRoot.querySelector("[data-tool]")) return null;
  return context().catch(() => null);
}

// "+25 XP" pops up from what was tapped and flies to the level in the header (or the Hero tab),
// which glows as it lands; the ring fills then. Resolves when it has landed (at once with reduced motion).
let flying = 0;   // rewards still in the air: the level in the header waits for them
function flyReward(origin, gained) {
  // The level in the header, or on a phone, where the header has scrolled away, the Hero tab.
  const inView = item => { const box = item.getBoundingClientRect(); return box.width > 0 && box.bottom > 0 && box.top < innerHeight; };
  const chip = [...document.querySelectorAll('[data-progress-chip], .tabbar [data-nav="hero"]')].find(inView);
  const from = origin?.isConnected ? origin.getBoundingClientRect() : null;
  if (!chip || !from || !from.width || reducedMotion() || !Element.prototype.animate) return Promise.resolve(false);
  const to = chip.getBoundingClientRect();
  const fly = document.createElement("span");
  fly.className = "xp-fly";
  fly.setAttribute("aria-hidden", "true");
  fly.textContent = `+${Math.round(gained)} XP`;
  document.body.append(fly);
  const width = fly.offsetWidth, height = fly.offsetHeight;
  const x = Math.min(innerWidth - width - 8, Math.max(8, from.left + from.width / 2 - width / 2)), y = from.top + from.height / 2 - height / 2;
  fly.style.left = x + "px";
  fly.style.top = y + "px";
  const dx = to.left + to.width / 2 - width / 2 - x, dy = to.top + to.height / 2 - height / 2 - y;
  const motion = fly.animate([
    { transform: "translate(0, 10px) scale(.5)", opacity: 0 },
    { transform: "translate(0, -18px) scale(1.15)", opacity: 1, offset: .2 },
    { transform: "translate(0, -22px) scale(1)", opacity: 1, offset: .38 },
    { transform: `translate(${dx * .5}px, ${Math.min(dy * .5, -22) - 36}px) scale(.85)`, opacity: 1, offset: .7 },
    { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: .25 }
  ], { duration: 1150, easing: "cubic-bezier(.35, .1, .3, 1)" });
  const land = () => {
    fly.remove();
    chip.classList.remove("is-gaining");
    void chip.offsetWidth;
    chip.classList.add("is-gaining");
    setTimeout(() => chip.classList.remove("is-gaining"), 900);
    return true;
  };
  return motion.finished.then(land, land);
}

// What a change earned: toasts for quests, badges, strikes and experience; for a tap, the
// experience flies to the level in the header and a sound plays as it lands; then the dialog
// for a new level or a victory.
function celebrate(reason, found = { quests: [], badges: [] }, tale = {}, origin = null) {
  const hero = heroNow();
  if (!shown) { updateLevelChip(hero); shown = { total: hero.total, level: hero.level }; return 0; }
  const before = shown;
  shown = { total: hero.total, level: hero.level };
  const gained = hero.total - before.total;
  const sound = gained > 0 ? soundFor(origin) : null;
  const landed = gained > 0 && origin ? flyReward(origin, gained) : Promise.resolve(false);
  for (const quest of found.quests) toast(`${symbol("target")}<span><strong>Quest complete</strong>${esc(quest.title)}</span><b>+${quest.reward} XP</b>`, "quest");
  for (const badge of found.badges) toast(`<span class="toast-medal">${medalArt({ ...badge, earned: true })}</span><span><strong>Badge earned</strong>${esc(badge.name)}</span><b>+${badge.xp} XP</b>`, "badge");
  const extra = found.quests.reduce((sum, quest) => sum + quest.reward, 0) + found.badges.reduce((sum, badge) => sum + badge.xp, 0);
  const own = gained - extra;
  const struck = tale.strike && strikeToast(hero, tale.strike, own);
  if (reason && own > 0 && !struck) toast(`${symbol("sparkle")}<span>${esc(reason)}</span><b>+${own} XP</b>`);
  if (found.quests.length || found.badges.length) announce([...found.quests.map(quest => "Quest complete: " + quest.title), ...found.badges.map(badge => "Badge earned: " + badge.name)].join(". "));
  let big = (tale.victory && victoryDialog(hero, tale.victory, before.level)) || (hero.level > before.level ? levelDialog(hero, before.level) : null);
  // While a practice tool is open the learner's hands are busy: no dialog, just a toast.
  if (big && !tale.victory && appRoot.querySelector("[data-tool]")) {
    toast(`${symbol("crown")}<span><strong>Level ${hero.level}</strong>${esc(hero.title)}</span>`, "badge");
    announce(`Level ${hero.level}: ${hero.title}.`);
    big = null;
  }
  const kind = big ? big.sound : found.badges.length ? "badge" : found.quests.length ? "quest" : struck ? "strike" : "xp";
  if (origin && gained > 0) flying++;
  landed.then(() => {
    if (origin && gained > 0) flying = Math.max(0, flying - 1);
    updateLevelChip();
    if (big) openDialog(big);
    sound?.then(ctx => { if (ctx && state.sounds !== "off") fanfare(ctx, kind); });
  });
  return gained;
}

function updateLevelChip(hero = heroNow()) {
  if (flying) return;
  const percent = hero.span ? Math.round(hero.into / hero.span * 100) : 0;
  for (const chip of document.querySelectorAll("[data-progress-chip]")) {
    chip.querySelector(".ring-value")?.setAttribute("stroke-dasharray", `${percent} 100`);
    const label = chip.querySelector("[data-chip-level]");
    if (label) label.textContent = hero.level;
    chip.setAttribute("aria-label", `Level ${hero.level}, ${hero.title}: ${hero.toNext} XP to the next level. Open your hero`);
  }
}

// What the tools may do: earn experience (capped per day and source), count time and set bests.
const capOf = source => `cap.${source}`;
function todayCount(metric) {
  return state.progress.counters[device]?.days?.[dateKey()]?.[metric] ?? 0;
}
const toolApi = {
  announce,
  reward({ source, skill = "general", xp = 0, cap = Infinity, metric, amount = 1, label, quiet = false }) {
    const grant = Math.max(0, Math.min(xp, cap - todayCount(capOf(source))));
    if (metric) addCount(state.progress, device, metric, amount);
    if (grant > 0) {
      addCount(state.progress, device, `xp.${skill}`, grant);
      addCount(state.progress, device, capOf(source), grant);
    }
    persist(undefined, quiet ? undefined : label);
    return grant;
  },
  count(metric, amount) {
    addCount(state.progress, device, metric, amount);
    persist();
  },
  record(id, value) {
    const better = setRecord(state.progress, id, value);
    if (better) persist();
    return better;
  },
  best: id => state.progress.records[id]?.v ?? 0,
  todaySeconds: metric => Object.values(state.progress.counters).reduce((sum, entry) => sum + (entry.days?.[dateKey()]?.[metric] ?? 0), 0),
  plan: () => todayPlan(viewState()),
  tick(key) {
    setMark(state.progress, "activities/" + key, true);
    persist("Step ticked.", "Session step done");
  },
  log({ minutes, piece = "", notes = "", exercises = "" }) {
    const entry = { id: crypto.randomUUID(), date: dateKey(), minutes: Math.round(minutes), piece, notes, exercises, difficulty: "", skills: "", updatedAt: Date.now() };
    const valid = readProgress({ ...emptyProgress(), journal: [entry] }).journal[0];
    if (!valid) { announce("Check the minutes: between 1 and 600."); return false; }
    state.progress.journal.push(valid);
    persist("Practice session saved in the journal.", "Journal entry");
    return true;
  }
};

// The ear trainer (tool-ear.js) imports nothing, so its sound, the microphone and its remembered
// settings come through here too. Each play() has a gain of its own, which its stop() fades out.
const earApi = {
  ...toolApi,
  async play(notes) {
    const ctx = await context();
    const out = ctx.createGain();
    out.connect(ctx.destination);
    const start = ctx.currentTime + .03;
    for (const { midi, at = 0, volume = .7, length } of notes) pluck(ctx, midi, start + at, { volume, length, destination: out });
    return () => {
      out.gain.setTargetAtTime(0, ctx.currentTime, .015);
      setTimeout(() => out.disconnect(), 150);
    };
  },
  listen: async onFrame => listen(await context(), onFrame),
  settings: defaults => toolSettings("ear", defaults),
  today: metric => toolApi.todaySeconds(metric)
};

// ---------------------------------------------------------------- appearance

function savedTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    return saved === "light" || saved === "dark" ? saved : "auto";
  } catch {
    return "auto";
  }
}

function applyTheme(theme) {
  state.theme = theme;
  if (theme === "auto") delete root.dataset.theme;
  else root.dataset.theme = theme;
  // The browser's own toolbar should match the page, not the device, once a theme is chosen.
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = theme === "auto" ? meta.dataset.auto : themeColors[theme];
  }
}

function chooseTheme(theme) {
  applyTheme(theme);
  try {
    if (theme === "auto") localStorage.removeItem(themeKey);
    else localStorage.setItem(themeKey, theme);
  } catch { /* the choice lasts until the page closes */ }
}

// Reward sounds are on unless switched off in Settings; the choice stays on this device.
function savedSounds() {
  try { return localStorage.getItem(soundKey) === "off" ? "off" : "on"; } catch { return "on"; }
}

function chooseSounds(value) {
  state.sounds = value === "off" ? "off" : "on";
  try {
    if (state.sounds === "off") localStorage.setItem(soundKey, "off");
    else localStorage.removeItem(soundKey);
  } catch { /* the choice lasts until the page closes */ }
}

// ---------------------------------------------------------------- history: Back returns you to where you were

history.scrollRestoration = "manual";
const positions = new Map();
try {
  for (const [id, offset] of JSON.parse(sessionStorage.getItem(scrollKey) ?? "[]")) positions.set(id, offset);
} catch { /* start with nothing remembered */ }
let entry;

function rememberScroll() {
  if (entry) positions.set(entry, window.scrollY);
}

// Marks the history entry now on screen. Returns the offset to go back to when the visitor has
// been here before (Back, Forward, reload), or null when the entry is new.
function enterEntry() {
  const known = history.state?.guitar;
  if (known) {
    entry = known;
    return positions.get(known) ?? 0;
  }
  entry = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  history.replaceState({ ...history.state, guitar: entry }, "");
  return null;
}

window.addEventListener("pagehide", () => {
  rememberScroll();
  try {
    sessionStorage.setItem(scrollKey, JSON.stringify([...positions].slice(-60)));
  } catch { /* scroll positions are a convenience */ }
});

// ---------------------------------------------------------------- what runs inside a screen

// Lessons, days and #reading/guided have a step-by-step exercise; guided-practice.js draws it
// into the screen's [data-guided-practice] card. The practice room's tools draw into [data-tool].
// #duel's fight (tool-duel.js) is a tool too. Each keeps running until the screen changes.
const tools = {
  session: mountSession, metronome: mountMetronome, rhythm: mountRhythm, tuner: mountTuner, chords: mountChords, compas: mountCompas,
  ear: root => mountEar(root, earApi), duel: mountDuel
};

function mountScreen(page, id) {
  unmountScreen();
  unmountScreen = () => {};
  const toolRoot = appRoot.querySelector("[data-tool]");
  if (toolRoot && tools[toolRoot.dataset.tool]) {
    unmountScreen = tools[toolRoot.dataset.tool](toolRoot, toolApi);
    return;
  }
  const calendar = appRoot.querySelector("[data-calendar]");
  if (calendar) mountCalendar(calendar);
  const guided = appRoot.querySelector("[data-guided-practice]");
  if (!guided) return;
  if (page === "lesson") unmountScreen = mountGuidedPractice(guided, guidedCoreLessons[id]);
  if (page === "reading" && id === "guided") unmountScreen = mountGuidedPractice(guided, guidedTheory);
  if (page === "day") {
    const day = course.days.find(item => String(item.id) === id);
    unmountScreen = mountGuidedPractice(guided, guidedDays[id], {
      optional: day?.watch.startsWith("Rest"),
      markComplete: () => {
        setMark(state.progress, "days/" + id, true);
        const box = appRoot.querySelector(`[data-day="${id}"]`);
        if (box) box.checked = true;
        appRoot.querySelector(`.daystrip [href="#day/${id}"]`)?.classList.add("complete");
        persist("Day marked complete.", `Day ${id} complete`, {}, guided.querySelector("button:focus") ?? box ?? guided);
      }
    });
  }
}

// ---------------------------------------------------------------- showing a screen

function currentRoute() {
  const hash = location.hash === "#main" ? "" : location.hash;
  return (hash.slice(1) || "home").split("/");
}

function markCurrent(nav) {
  for (const item of document.querySelectorAll("[data-nav]")) {
    const [own, ...group] = item.dataset.nav.split(" ");
    if (own === nav) item.setAttribute("aria-current", "page");
    else if (group.includes(nav)) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  }
}

// What the views draw from: the state, with the sync and app details of this moment.
function viewState(extra = {}) {
  const now = sync.state();
  state.sync = { ...now, link: now.code ? sync.linkFor(now.code) : "", share: typeof navigator.share === "function" };
  return { ...state, ...extra };
}

// top: a scroll offset to move to, or null to leave the page where it is.
// arrive: false when redrawing the screen the visitor is already on.
function show({ top = 0, focus = true, arrive = true, jump = false, stay = false } = {}) {
  if (location.hash === "#main" && appRoot.childElementCount) return;   // the skip link
  const [page, id] = currentRoute();
  if (arrive) {
    if (page === "lesson" && lessons.has(id) && state.progress.lastLesson !== id) {
      setChoice(state.progress, "lastLesson", id);
      state.storageOk = saveProgress(state.progress);
      sync.schedule();
    }
    if (page === "reading" && readingPresets.includes(id)) {
      Object.assign(state.reading, { mode: id === "notes" ? "notes" : "melody", level: id === "assessment" ? "treble" : "open", bars: id === "assessment" ? 4 : 2 });
      nextQuestion(true);
    }
    if (page === "settings") importPending = null;
    if (page !== "sync") { state.syncMessage = ""; state.syncReveal = false; state.joinCode = ""; }
    // A sync link's code is read once and taken out of the address, so it stays out of history.
    if (page === "sync" && id) {
      state.joinCode = decodeURIComponent(id);
      history.replaceState(history.state, "", "#sync");
    }
    state.confirmDelete = null;
    state.confirm = null;
  }
  const { nav, html } = renderRoute(viewState(), page, id);
  appRoot.innerHTML = html;
  finish(nav, { top, focus, arrive, jump, stay, page, id });
}

// Addresses of a part inside a hero tab, rather than of a tab: #hero/calendar, #hero/lands.
const heroParts = ["calendar", "lands"];

// jump: a fresh visit to an address like #technique/thumb opens at that part of the screen. A
// tab of the hero screen opens at its tabs; #hero/calendar and #hero/lands open at those parts
// of their tabs. stay: from one hero tab to another, where the page is, with the focus on the tab.
function finish(nav, { top = null, focus = false, arrive = false, jump = false, stay = false, page, id } = {}) {
  root.classList.remove("deep", "returning");
  // A screen can name itself for the tab (Today's banner shows the player's name as its heading).
  const named = appRoot.querySelector("[data-doc-title]")?.dataset.docTitle;
  document.title = `${named || appRoot.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim() || "Today"} · Guitar Academy`;
  markCurrent(nav);
  updateLevelChip();
  mountScreen(page, id);
  centerMaps();
  placeToasts();
  if (stay) {
    appRoot.querySelector(".hero-tab")?.classList.add("is-entering");
    window.scrollTo({ top, behavior: "instant" });
    appRoot.querySelector('.hero-tabs [aria-current="page"]')?.focus({ preventScroll: true });
    showCurrentTab();
    return;
  }
  if (arrive) appRoot.firstElementChild?.classList.add("is-entering");
  const target = !id ? null : page === "technique" ? "technique-" + id : page === "hero" ? (heroParts.includes(id) ? "hero-" + id : "hero-tabs") : null;
  const anchor = (jump || arrive && top === 0) && target ? document.getElementById(target) : null;
  if (anchor) {
    anchor.scrollIntoView({ behavior: "instant", block: "start" });
    if (focus) (anchor.querySelector('[aria-current="page"]') ?? anchor).focus({ preventScroll: true });
    showCurrentTab();
    return;
  }
  showCurrentTab();
  if (top !== null) window.scrollTo({ top, behavior: "instant" });
  if (focus) mainElement.focus({ preventScroll: true });
}

// On a narrow screen the hero's tabs scroll sideways: keep the current one in view.
function showCurrentTab() {
  const tabs = appRoot.querySelector(".hero-tabs ul");
  const current = tabs?.querySelector('[aria-current="page"]');
  if (!current || tabs.scrollWidth <= tabs.clientWidth + 1) return;
  const box = current.getBoundingClientRect(), frame = tabs.getBoundingClientRect();
  if (box.left < frame.left || box.right > frame.right) tabs.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2;
}

// Draw the screen again in place. Screens with a running tool are left alone unless asked.
function redraw({ force = false } = {}) {
  if (!force && appRoot.querySelector("[data-tool]")) { updateLevelChip(); return; }
  show({ top: null, focus: false, arrive: false });
}

// index.html already holds the home page a first-time visitor sees, so it is on screen before
// this script arrives. When that copy is exactly what we would draw, keep it and only give the
// checklist today's date; otherwise draw the screen ourselves.
function start() {
  const restored = enterEntry();
  const [page, id] = currentRoute();
  if (page === "home" && !id && restored === null && appRoot.childElementCount && !engaged(state.progress)) {
    const expected = document.createElement("div");
    expected.innerHTML = renderRoute(viewState({ today: prerenderDate }), "home").html;
    if (expected.innerHTML === appRoot.innerHTML) {
      for (const input of appRoot.querySelectorAll("[data-activity]")) {
        input.dataset.activity = input.dataset.activity.replace(prerenderDate, dateKey());
      }
      finish("home");
      return;
    }
  }
  show({ top: restored, focus: false, arrive: false, jump: restored === null });
}

// ---------------------------------------------------------------- curriculum search

function filterLessons() {
  const { query, language, level: selectedLevel, status } = Object.fromEntries(new FormData(appRoot.querySelector("#filters")));
  const terms = query.toLocaleLowerCase().trim().split(/\s+/);
  const flags = id => state.progress.lessons[id] ?? {};
  const matching = course.lessons.filter(lesson => {
    const text = [lesson.title, lesson.videoTitle, lesson.teacher, lesson.objective, lesson.adaptation, lesson.drill,
      modules.get(lesson.module)?.title].join(" ").toLocaleLowerCase();
    return terms.every(term => text.includes(term)) && (!language || lesson.language === language) &&
      (!selectedLevel || level(lesson.module) === selectedLevel) &&
      (!status || (status === "todo" && !flags(lesson.id).practised) ||
        (status === "done" && flags(lesson.id).practised) || (status === "mastered" && flags(lesson.id).mastered));
  });
  appRoot.querySelector("#lesson-results").innerHTML = renderLessonResults(viewState(), matching);
}

// ---------------------------------------------------------------- reading trainer

function nextQuestion(reset = false) {
  const { reading } = state;
  state.question = newQuestion(reading.mode, reading.level, reset ? undefined : state.question?.key, reading.bars);
  state.answer = undefined;
  if (reset) { reading.attempts = 0; reading.correct = 0; }
}

function redrawReading(target, whole = false) {
  if (whole) redraw();
  else appRoot.querySelector("#reading-question").innerHTML = renderQuestion(viewState());
  appRoot.querySelector(target)?.focus({ preventScroll: true });
}

function chooseAnswer(index) {
  const { reading } = state;
  const question = state.question;
  if (state.answer || !question.answers?.[index]) return;
  state.answer = question.answers[index];
  reading.attempts++;
  const right = question.correct.includes(state.answer);
  if (right) {
    reading.correct++;
    toolApi.reward({ source: "reading", skill: "reading", xp: 2, cap: 40, metric: "n.reading", amount: 1, quiet: true });
  }
  redrawReading("[data-new-question]");
  announce(right ? "Correct." : "Answer: " + question.correct[0] + ".");
}

// ---------------------------------------------------------------- video

function videoFrame(id, title, start, end) {
  const embed = new URL("https://www.youtube-nocookie.com/embed/" + id);
  embed.searchParams.set("autoplay", "1");
  embed.searchParams.set("playsinline", "1");
  if (start) embed.searchParams.set("start", start);
  if (end) embed.searchParams.set("end", end);
  const iframe = document.createElement("iframe");
  iframe.src = embed.href;
  iframe.title = title;
  iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  return iframe;
}

function offlineNote(container) {
  const note = document.createElement("p");
  note.className = "poster-note";
  note.textContent = "Videos need a connection. Everything else here works offline.";
  container.append(note);
}

function playVideo(button) {
  const lesson = lessons.get(button.dataset.video);
  const player = button.closest(".video-unloaded");
  if (navigator.onLine === false) { if (!player.querySelector(".poster-note:last-child")?.textContent.startsWith("Videos need")) offlineNote(player); return; }
  const frame = videoFrame(lesson.video, lesson.videoTitle ?? lesson.title, lesson.start, lesson.end);
  player.classList.replace("video-unloaded", "video");
  player.replaceChildren(frame);
  frame.focus();
}

function playSupportingVideo(button) {
  const id = button.dataset.supportVideo;
  const list = button.closest(".support-videos");
  list.querySelector(".support-player")?.remove();
  if (navigator.onLine === false) { announce("Videos need a connection."); return; }
  const frame = videoFrame(id, videoInfo(id).title, button.dataset.start, button.dataset.end);
  const player = document.createElement("div");
  player.className = "video support-player";
  player.append(frame);
  button.closest("li").append(player);
  frame.focus();
}

// ---------------------------------------------------------------- backup

function exportBackup() {
  const file = new Blob([JSON.stringify(state.progress, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const download = Object.assign(document.createElement("a"), { href: url, download: "guitar-academy-" + dateKey() + ".json" });
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  announce("Backup downloaded.");
}

async function readBackup(input) {
  importPending = null;
  const feedback = appRoot.querySelector("#import-feedback");
  const file = input.files[0];
  if (!file) { feedback.textContent = ""; return; }
  try {
    if (file.size > 10_000_000) throw new Error("This file is too large for a progress backup.");
    const imported = readProgress(JSON.parse(await file.text()));
    if (!input.isConnected || input.files[0] !== file) return;
    importPending = imported;
    feedback.innerHTML = renderImportSummary(viewState(), imported);
  } catch (error) {
    if (!input.isConnected || input.files[0] !== file) return;
    feedback.textContent = error instanceof SyntaxError ? "This file is not valid JSON." : error.message;
  }
}

// ---------------------------------------------------------------- journal

function redrawJournal(target) {
  appRoot.querySelector("#journal-entries").innerHTML = renderJournalEntries(viewState());
  appRoot.querySelector(target)?.focus({ preventScroll: true });
}

function deleteEntry(id) {
  removeEntry(state.progress, id);
  state.confirmDelete = null;
  persist("Practice session deleted.");
  if (location.hash === "#journal/" + id) location.hash = "journal";   // it was open in the form
  else redrawJournal("#journal-entries a, #journal-form [name=date]");
}

// ---------------------------------------------------------------- sync

// The academy's part of what is synced: this page keeps the record in memory, so sync reads
// and merges it here (see sync.js, register).
sync.register("academy", {
  read: () => state.progress,
  merge(remote) {
    const merged = mergeProgress(state.progress, readProgress(remote));
    const before = JSON.stringify(state.progress);
    if (JSON.stringify(merged) === before) return false;
    state.progress = merged;
    state.storageOk = saveProgress(state.progress);
    return true;
  }
});
sync.onMerged(() => {
  state.quiz = loadQuiz();
  claim(state.progress, state.quiz, heroContext(viewState()));
  saveProgress(state.progress);
  shown = null;
  celebrate();
  redraw();
  announce("Progress from your other devices is here.");
});
sync.subscribe(now => {
  if (now.status === "synced" && now.on) {
    // A device that syncs counts itself once a day (the "Everywhere you play" achievement).
    if (!todayCount("n.synced")) { addCount(state.progress, device, "n.synced", 1); saveProgress(state.progress); }
  }
  const status = appRoot.querySelector("[data-sync-status]");
  if (currentRoute()[0] === "sync" && (!status || now.status !== "syncing")) redraw();
  else if (currentRoute()[0] === "settings" && now.status !== "syncing") redrawSettings();
});

// Settings shows sync, install and offline states; redraw it for them unless a backup file is
// waiting to be merged, which a redraw would drop.
function redrawSettings() {
  if (appRoot.querySelector("#backup-file")?.files?.length || importPending) return;
  redraw();
}

async function syncAction(button) {
  const action = button.dataset.sync;
  const route = currentRoute();
  if (action === "create") {
    button.disabled = true;
    const now = await sync.create();
    state.syncMessage = now.on ? "" : (now.error?.message ?? "Sync could not start. Try again.");
    if (now.on) announce("Sync is on. Add your other devices with the QR code or the link.");
    redraw();
  }
  if (action === "join") {
    button.disabled = true;
    const result = await sync.join(button.dataset.code);
    state.syncMessage = result.ok ? "" : result.message;
    announce(result.message);
    if (result.ok) state.joinCode = "";
    redraw();
  }
  if (action === "now") { await sync.syncNow(); redraw(); }
  if (action === "copy") {
    try { await navigator.clipboard.writeText(state.sync.link); announce("Sync link copied."); toast(`${symbol("copy")}<span>Sync link copied</span>`); }
    catch { announce("Copying is not allowed here. Select the code instead."); state.syncReveal = true; redraw(); }
  }
  if (action === "share") {
    try { await navigator.share({ title: "Guitar Academy sync", text: "Open this on your other device to sync your guitar practice.", url: state.sync.link }); } catch { /* cancelled */ }
  }
  if (action === "reveal") { state.syncReveal = !state.syncReveal; redraw(); appRoot.querySelector('[data-sync="reveal"]')?.focus({ preventScroll: true }); }
  if (action === "ask-leave") { state.confirm = "sync-leave"; redraw(); appRoot.querySelector('[data-sync="leave"]')?.focus({ preventScroll: true }); }
  if (action === "ask-erase") { state.confirm = "sync-erase"; redraw(); appRoot.querySelector('[data-sync="erase"]')?.focus({ preventScroll: true }); }
  if (action === "cancel") { state.confirm = null; redraw(); }
  if (action === "leave") { sync.leave(); state.confirm = null; announce("Sync is off on this device. Its progress stays here."); redraw(); }
  if (action === "erase") {
    const result = await sync.erase();
    state.confirm = null;
    state.syncMessage = result.ok ? "The synced copy is deleted. Each device keeps its own progress." : result.message;
    announce(state.syncMessage);
    redraw();
  }
  if (route[0] !== "sync" && route[0] !== "settings") redraw();
}

// ---------------------------------------------------------------- the app: install, update, offline

function drawBanner() {
  if (!banner) return;
  const parts = [];
  if (app.update) parts.push(`<p>${symbol("sparkle")}<span>A new version of the academy is ready.</span><button type="button" class="btn btn--small" data-update>Reload</button></p>`);
  if (!app.online) parts.push(`<p class="banner--quiet">${symbol("offline")}<span>Offline. Everything you do is saved here${state.sync?.on ? " and syncs when you are back online" : ""}.</span></p>`);
  banner.innerHTML = parts.join("");
  banner.hidden = !parts.length;
}
onAppChange(() => {
  drawBanner();
  const [page] = currentRoute();
  if (page === "settings") redrawSettings();
  if (page === "home" && appRoot.querySelector(".rail") && !document.activeElement?.closest?.(".today")) refreshHomeRail();
});
banner?.addEventListener("click", event => { if (event.target.closest("[data-update]")) applyUpdate(); });

async function installApp() {
  const accepted = await install();
  announce(accepted ? "The academy is installed." : "Installation cancelled.");
  redraw();
}

// ---------------------------------------------------------------- events

appRoot.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.closest("[data-tool]") || button.closest("[data-guided-practice]")) return;
  const data = button.dataset;
  if (data.video) playVideo(button);
  if (data.supportVideo) playSupportingVideo(button);
  if (data.minutes) {
    setChoice(state.progress, "minutes", Number(data.minutes));
    persist("Practice length updated.");
    redraw();
    appRoot.querySelector(`[data-minutes="${state.progress.minutes}"]`)?.focus({ preventScroll: true });
  }
  if (data.mode) {
    if (state.reading.mode === data.mode) return;
    state.reading.mode = data.mode;
    nextQuestion(true);
    redrawReading(`[data-mode="${state.reading.mode}"]`, true);
  }
  if ("answer" in data) chooseAnswer(Number(data.answer));
  if ("newQuestion" in data) {
    nextQuestion();
    redrawReading(state.question.answers ? "[data-answer]" : "[data-new-question]");
  }
  if ("export" in data) exportBackup();
  if ("confirmImport" in data && importPending) {
    state.progress = mergeProgress(state.progress, importPending);
    persist(undefined, "Backup merged");
    appRoot.querySelector("#backup-file").value = "";
    appRoot.querySelector("#import-feedback").textContent = state.storageOk ? "Backup merged." : "Merged for this session. Browser storage is unavailable.";
    importPending = null;
  }
  if (data.questMark) {
    const id = data.questLesson, flag = data.questMark;
    setMark(state.progress, `lessons/${id}/${flag}`, true);
    const box = appRoot.querySelector(`[data-lesson="${id}"][data-flag="${flag}"]`);
    if (box) box.checked = true;
    persist(`${markLabels[flag]}: marked.`, markLabels[flag], { strike: id }, button);
    refreshQuestBar(id, true);
  }
  if (data.soundChoice) {
    chooseSounds(data.soundChoice);
    redraw();
    appRoot.querySelector(`[data-sound-choice="${state.sounds}"]`)?.focus({ preventScroll: true });
    announce(state.sounds === "on" ? "Sound effects on." : "Sound effects off.");
    if (state.sounds === "on") context().then(ctx => fanfare(ctx, "quest")).catch(() => {});
  }
  if (data.themeChoice) {
    chooseTheme(data.themeChoice);
    redraw();
    appRoot.querySelector(`[data-theme-choice="${state.theme}"]`)?.focus({ preventScroll: true });
    announce(state.theme === "auto" ? "Following your device’s appearance." : `${state.theme === "dark" ? "Dark" : "Light"} appearance on.`);
  }
  if (data.askDelete) {
    state.confirmDelete = data.askDelete;
    redrawJournal(`[data-delete-entry="${data.askDelete}"]`);
  }
  if ("cancelDelete" in data) {
    const id = state.confirmDelete;
    state.confirmDelete = null;
    redrawJournal(`[data-ask-delete="${id}"]`);
  }
  if (data.deleteEntry) deleteEntry(data.deleteEntry);
  if (data.sync) syncAction(button);
  if ("install" in data) installApp();
  if ("dismissInstall" in data) {
    state.installDismissed = true;
    try { localStorage.setItem(installKey, "1"); } catch { /* lasts until the page closes */ }
    redraw();
  }
  if ("saveEverything" in data) {
    button.disabled = true;
    const feedback = appRoot.querySelector("[data-save-feedback]");
    if (feedback) feedback.textContent = "Saving…";
    saveEverything().then(ok => {
      if (feedback) feedback.textContent = ok ? "Saved. The score videos and reading sheets now open offline." : "Not saved. Check the connection and try again.";
      button.disabled = false;
    });
  }
});

const markLabels = { watched: "Video watched", practised: "Lesson practised", mastered: "Skill mastered" };
appRoot.addEventListener("change", event => {
  const input = event.target;
  if (input.closest("[data-tool]")) return;
  const { reading } = state;
  const { lesson, flag, assessment, day, activity } = input.dataset;
  let reason;
  if (lesson) { setMark(state.progress, `lessons/${lesson}/${flag}`, input.checked); reason = markLabels[flag]; queueMicrotask(() => refreshQuestBar(lesson)); }
  if (assessment) {
    setMark(state.progress, "assessments/" + assessment, input.checked);
    appRoot.querySelector("#module-status").innerHTML = renderModuleStatus(viewState(), modules.get(assessment));
    const boss = appRoot.querySelector("#module-boss");
    if (boss) boss.innerHTML = renderModuleBoss(viewState(), modules.get(assessment));
    reason = "Boss beaten";
  }
  if (day) {
    setMark(state.progress, "days/" + day, input.checked);
    appRoot.querySelector(`.daystrip [href="#day/${day}"]`)?.classList.toggle("complete", input.checked);
    reason = `Day ${day} complete`;
  }
  if (activity) {
    setMark(state.progress, "activities/" + activity, input.checked);
    const total = appRoot.querySelectorAll("[data-activity]").length;
    const checked = appRoot.querySelectorAll("[data-activity]:checked").length;
    appRoot.querySelector("#activity-total").textContent = `${checked} of ${total} checked`;
    reason = "Session step done";
  }
  if (lesson || assessment || day || activity) {
    const tale = !input.checked ? {} : lesson ? { strike: lesson } : assessment ? { victory: assessment } : {};
    persist(input.checked ? "Progress marked." : "Progress mark removed.", input.checked ? reason : undefined, tale, input.checked ? input.closest("label, li") ?? input : null);
    if (activity && currentRoute()[0] === "home") {
      markNextStep();
      refreshHomeRail({ cheer: input.checked });
    }
  }
  if (input.form?.id === "hero-form" && lookInputs.includes(input.name)) previewLook(input.form);
  if (input.id === "reading-level") {
    reading.level = input.value;
    nextQuestion(true);
    redrawReading("#reading-level");
  }
  if (input.id === "reading-bars") {
    reading.bars = Number(input.value);
    nextQuestion(true);
    redrawReading("#reading-bars");
  }
  if (input.id === "backup-file") readBackup(input);
  if (input.form?.id === "filters") filterLessons();
});

// The cards beside and under the session on Today (the bard, the map, the quests and the course's
// progress) follow ticks without redrawing the checklist.
// cheer: the bard hops and sparkles for a step just done.
function refreshHomeRail({ cheer = false } = {}) {
  const fresh = document.createElement("div");
  fresh.innerHTML = renderRoute(viewState(), "home").html;
  const rail = appRoot.querySelector(".rail"), next = fresh.querySelector(".rail");
  if (!rail || !next) return;
  rail.innerHTML = next.innerHTML;
  for (const part of [".dash-more", ".where-strip"]) {
    const now = appRoot.querySelector(part), then = fresh.querySelector(part);
    if (now && then) now.innerHTML = then.innerHTML;
  }
  refreshPlayer(fresh.querySelector(".player"), cheer);
  centerMaps();
}

// The banner at the top of Today: its numbers and next quest are drawn again, the experience bar
// grows to its new width, and the bard cheers when a step is ticked.
function refreshPlayer(next, cheer) {
  const player = appRoot.querySelector(".player");
  if (!player || !next || player.contains(document.activeElement)) return;
  const coin = player.querySelector(".player-level");
  const sameLevel = coin?.textContent === next.querySelector(".player-level")?.textContent;
  const before = player.querySelector(".xpbar > span")?.style.width;
  for (const part of [".player-hud", ".player-crest", ".player-quest"]) {
    const now = player.querySelector(part), then = next.querySelector(part);
    if (now && then) now.innerHTML = then.innerHTML;
  }
  if (coin) coin.textContent = next.querySelector(".player-level")?.textContent ?? coin.textContent;
  const fill = player.querySelector(".xpbar > span");
  if (fill && before && sameLevel && fill.style.width !== before) {
    const after = fill.style.width;
    fill.style.width = before;
    fill.getBoundingClientRect();
    fill.style.width = after;
  }
  const figure = player.querySelector(".player-portrait svg.bard");
  if (cheer && figure) figure.outerHTML = bard(heroNow(), lookNow(), { crop: "card", fill: true, cheer: true });
}

// The lesson's quest bar follows its marks. keepFocus: the bar's own button was used, so the
// focus moves to the new one.
function refreshQuestBar(id, keepFocus = false) {
  const bar = appRoot.querySelector("[data-quest-bar]");
  if (!bar) return;
  const focused = keepFocus || bar.contains(document.activeElement);
  const fresh = document.createElement("div");
  fresh.innerHTML = renderQuestBar(viewState(), id);
  const next = fresh.firstElementChild;
  if (!next) return;
  bar.replaceWith(next);
  placeToasts();
  if (focused) next.querySelector(".quest-bar-btn")?.focus({ preventScroll: true });
}

// Today's next unticked step stands out, so it is clear where you are in the session.
function markNextStep() {
  const items = [...appRoot.querySelectorAll(".practice-list > li")];
  const next = items.find(item => !item.querySelector("[data-activity]")?.checked);
  for (const item of items) item.classList.toggle("is-next", item === next);
}

// The map scrolls sideways on a narrow screen: bring the land where you are into view.
function centerMaps() {
  for (const map of appRoot.querySelectorAll(".tale-map")) {
    if (map.scrollWidth <= map.clientWidth + 1) continue;
    const here = map.querySelector('[aria-current="step"]') ?? map.querySelector(".map-lair");
    if (!here) continue;
    const box = here.getBoundingClientRect(), frame = map.getBoundingClientRect();
    map.scrollLeft += box.left + box.width / 2 - (frame.left + frame.width / 2);
  }
}

// The practice calendar on the hero screen: the newest weeks in view, and a day's experience on
// hover, on a tap and on keyboard focus. The arrow keys move between days, Home and End along a row.
function mountCalendar(frame) {
  const card = frame.closest(".cal");
  const tip = card?.querySelector(".cal-tip");
  const cells = [...frame.querySelectorAll(".cal-cell")];
  const columns = frame.querySelectorAll(".cal-month").length;
  if (!tip || !columns) return;
  if (frame.scrollWidth > frame.clientWidth + 1) frame.scrollLeft = frame.scrollWidth;
  let hot = null;
  const show = cell => {
    hot?.classList.remove("is-hot");
    hot = cell;
    if (!cell) { tip.hidden = true; return; }
    cell.classList.add("is-hot");
    const xp = Number(cell.dataset.xp);
    tip.querySelector("strong").textContent = xp ? `${xp.toLocaleString("en-US")} XP` : "No practice";
    tip.querySelector("span").textContent = cell.dataset.day;
    tip.hidden = false;
    const box = cell.getBoundingClientRect(), base = card.getBoundingClientRect(), half = tip.offsetWidth / 2;
    const left = Math.min(Math.max(box.left - base.left + box.width / 2, half + 4), base.width - half - 4);
    tip.style.left = `${left}px`;
    tip.style.top = `${box.top - base.top}px`;
  };
  frame.addEventListener("pointerover", event => { const cell = event.target.closest(".cal-cell[role]"); if (cell) show(cell); });
  frame.addEventListener("pointerleave", event => { if (event.pointerType === "mouse" && !frame.contains(document.activeElement)) show(null); });
  frame.addEventListener("focusin", event => { if (event.target.matches(".cal-cell[role]")) show(event.target); });
  frame.addEventListener("focusout", event => { if (!frame.contains(event.relatedTarget)) show(null); });
  frame.addEventListener("scroll", () => { if (hot) show(hot); }, { passive: true });
  frame.addEventListener("keydown", event => {
    const index = cells.indexOf(event.target);
    if (index < 0) return;
    const week = index % columns, rowStart = index - week;
    const target = {
      ArrowLeft: week > 0 ? index - 1 : -1, ArrowRight: week < columns - 1 ? index + 1 : -1,
      ArrowUp: index - columns, ArrowDown: index + columns, Home: rowStart, End: rowStart + columns - 1
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    let next = cells[target];
    if (event.key === "End") while (next && !next.matches("[role]") && cells.indexOf(next) > rowStart) next = cells[cells.indexOf(next) - 1];
    if (!next?.matches("[role]")) return;
    event.target.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });
}

// The look chooser on the hero screen shows the bard as you change them.
const lookInputs = ["skin", "hair", "style", "cloak"];
const lookFromForm = form => {
  const values = new FormData(form);
  return lookString(Object.fromEntries(lookInputs.map(field => [field, Number(values.get(field)) || 0])));
};
function previewLook(form) {
  const preview = form.querySelector("[data-look-preview]");
  if (preview) preview.innerHTML = bard(heroNow(), lookFromForm(form), { crop: "card" });
}

appRoot.addEventListener("input", event => {
  if (event.target.name === "query") filterLessons();
});

appRoot.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  if (form.closest("[data-tool]")) return;
  if (form.id === "hero-form") {
    const values = Object.fromEntries(new FormData(form));
    setProfile(state.progress, { name: values.name ?? "", path: values.path ?? "", look: lookFromForm(form) });
    persist("Hero saved.");
    redraw();
    return;
  }
  if (form.id === "sync-join") {
    const fake = { dataset: { sync: "join", code: new FormData(form).get("code") }, disabled: false };
    syncAction(fake);
    return;
  }
  if (form.id !== "journal-form") return;
  const values = Object.fromEntries(new FormData(form));
  const draft = { ...values, id: form.dataset.edit || crypto.randomUUID(), minutes: Number(values.minutes), updatedAt: Date.now() };
  const valid = readProgress({ ...emptyProgress(), journal: [draft] }).journal[0];
  if (!valid) { announce("Check the date and minutes."); return; }
  state.progress.journal = [...state.progress.journal.filter(item => item.id !== valid.id), valid];
  persist("Practice session saved.", form.dataset.edit ? undefined : "Journal entry", {}, event.submitter ?? form);
  if (location.hash === "#journal") show();
  else location.hash = "journal";
});

// In the reading trainer, 1–9 choose an answer.
document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || !/^[1-9]$/.test(event.key)) return;
  if (event.target.closest?.("input, select, textarea")) return;
  if (!appRoot.querySelector("#reading-question [data-answer]:not(:disabled)")) return;
  event.preventDefault();
  chooseAnswer(Number(event.key) - 1);
});

window.addEventListener("hashchange", () => {
  rememberScroll();
  const restored = enterEntry();
  // From tab to tab of the hero screen the page stays put, so the tabs stay under your finger.
  const [page, id] = currentRoute();
  const tabs = restored === null && page === "hero" && !heroParts.includes(id) ? appRoot.querySelector(".hero-tabs") : null;
  if (tabs && tabs.getBoundingClientRect().bottom > 0) { show({ top: scrollY, focus: false, stay: true }); return; }
  show({ top: restored ?? 0 });
});

// Another tab or the note quiz changed what is saved: take it in.
window.addEventListener("storage", event => {
  if (event.key === progressKey && event.newValue) {
    try {
      state.progress = mergeProgress(state.progress, readProgress(JSON.parse(event.newValue)));
      celebrate(undefined, claim(state.progress, state.quiz, heroContext(viewState())));
      redraw();
    } catch { /* not a record */ }
  }
  if (event.key === quizKey) {
    state.quiz = loadQuiz();
    persist(undefined, "Note quiz");
    redraw();
  }
});
// Coming back from the note quiz (in this tab or another): its points count toward the hero.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  const quiz = loadQuiz();
  if (JSON.stringify(quiz.xp) !== JSON.stringify(state.quiz.xp) || JSON.stringify(quiz.levels) !== JSON.stringify(state.quiz.levels)) {
    state.quiz = quiz;
    persist(undefined, "Note quiz");
    redraw();
  }
});

document.querySelector("#level-up")?.addEventListener("click", event => {
  if (event.target.closest("[data-close]") || event.target === event.currentTarget) event.currentTarget.close();
});

// The installed app counts its first launch of the day (the "On your home screen" achievement).
function countLaunch() {
  if (app.installed && !todayCount("n.app")) {
    addCount(state.progress, device, "n.app", 1);
    persist();
  }
}

// A sync link (#sync/CODE) opened as the first page: keep the code in memory, not in history.
function hideCodeFromHistory() {
  const [page, id] = currentRoute();
  if (page !== "sync" || !id) return;
  state.joinCode = decodeURIComponent(id);
  history.replaceState(history.state, "", "#sync");
}

// Quests and achievements already reached when the page opens: after an update of the academy,
// a backup, or practice in the note quiz or another tab. They are shown like any other.
function claimOnArrival() {
  const found = claim(state.progress, state.quiz, heroContext(viewState()));
  if (!found.quests.length && !found.badges.length) return;
  state.storageOk = saveProgress(state.progress);
  sync.schedule();
  celebrate(undefined, found);
  if (["home", "hero"].includes(currentRoute()[0])) redraw();
}

applyTheme(savedTheme());
startApp();
sync.start();
hideCodeFromHistory();
start();
celebrate();
claimOnArrival();
countLaunch();
drawBanner();
