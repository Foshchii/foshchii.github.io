// Gives Danskdag's pictures some gentle motion: the sea and the boats on the quest map and in the harbour, the lake under
// the castle, the lanterns. The pictures themselves stay as they are. A canvas lies over each of them and covers only
// what moves, so nothing is lost when it is missing.
//
// It starts after the page has loaded and rests while a picture is off the screen or the tab is hidden. It stays away
// when the device asks for less motion or for less data, unless the learner switches it on. The choice is made with the
// button on the map or in Settings (settings() is called by mode() in index.html) and is kept on the device.
// The drawing is in pictures.js, which loads only when something is going to move.

const key = "danskdag.motion", less = matchMedia("(prefers-reduced-motion: reduce)");
const file = name => new URL(name, import.meta.url);
const main = document.querySelector("main"), root = document.documentElement;
const wanted = () => {
  const choice = localStorage.getItem(key);
  return choice ? choice === "on" : !less.matches && !navigator.connection?.saveData;
};
// Times a second. Drawn in steps, like the pictures themselves.
const pace = 12;

document.head.insertAdjacentHTML("beforeend", `<style>
.picMove{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;transition:opacity .9s}
.picMove.new{opacity:0}
.lvMap>.picMove{z-index:-2}
.scene>.picMove{z-index:-2;inset:auto 0 0 auto;object-position:right top;image-rendering:pixelated}
@media(max-width:800px){.scene>.picMove{right:-7%;width:115%}}
.picButton{position:absolute;z-index:1;top:2px;right:2px;width:44px;height:44px;display:grid;place-items:center;touch-action:manipulation}
.picButton span{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;color:#fff;background:#1c203fa6;transition:background .15s}
.picButton:hover span,.picButton:focus-visible span{background:#1c203f}
@keyframes picSwing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes picNod{0%,86%,100%{transform:none}90%{transform:rotate(-7deg)}95%{transform:translateY(-3%)}}
.picMoving :is(.lvString svg,.lvLamp):not(.off),.picMoving .lvWon svg{transform-origin:50% 6%;animation:picSwing 3.6s ease-in-out infinite}
.picMoving .lvString svg:nth-child(2n){animation-duration:4.3s;animation-delay:-1.2s}
.picMoving .lvString svg:nth-child(3n){animation-duration:3.9s;animation-delay:-2.5s}
.picMoving .talkAvatar svg{transform-origin:50% 90%;animation:picNod 9s ease-in-out infinite}
</style>`);

/* ---------- loading ---------- */

let tools = null;
const got = {};
const once = (name, make) => got[name] ??= make();
async function image(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
function read(width, height, paint) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height }), pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.imageSmoothingQuality = "high";
  paint(pen);
  return pen.getImageData(0, 0, width, height).data;
}
const colours = data => new Uint32Array(data.buffer), rest = () => new Promise(go => setTimeout(go));
// The island in one dot for each picture point, or in four where the screen shows that much.
const island = fine => once("island" + fine, async () => {
  const [picture, mask, plates] = await Promise.all([image(file("../quest-island.webp")), image(file("mask.webp")), image(file("plates.webp"))]);
  const { width: w, height: h } = tools.size, W = w * fine, H = h * fine, k = fine / 2;
  // Each of these holds the page for a moment, so it can answer a tap in between.
  const still = pen => pen.drawImage(picture, 0, 0, W, H), dots = async (...what) => { await rest(); return colours(read(...what)); };
  const made = await tools.island({
    fine, rest, mask: (await dots(w, h, pen => pen.drawImage(mask, 0, 0))).map(c => c & 255),
    picture: await dots(W, H, still),
    clean: await dots(W, H, pen => {
      still(pen);
      for (const [x, y, pw, ph, ax, ay] of tools.plates) pen.drawImage(plates, ax, ay, pw, ph, x * k, y * k, pw * k, ph * k);
    })
  });
  if (!made) throw new Error("The picture can't be read here");
  return made;
});

/* ---------- what is on the screen ---------- */

// One for each kind of picture. It keeps its canvas, so a map that is drawn again shows the sea at once.
const shows = new Map();
const seen = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) for (const s of shows.values()) if (s.canvas === target) s.seen = isIntersecting; run(); });
let clock = 0, before = 0, waiting = 0;

function show(name, holder, make, steps = pace) {
  let s = shows.get(name);
  if (!s) {
    const { width, height, draw } = make(), canvas = Object.assign(document.createElement("canvas"), { width, height, className: "picMove new" });
    canvas.setAttribute("aria-hidden", "true");
    const pen = canvas.getContext("2d"), frame = new ImageData(width, height), out = new Uint32Array(frame.data.buffer);
    s = { name, canvas, seen: false, last: 0, pace: slow ? 6 : steps, cost: 0, drawn: 0, paint(t) { draw(out, t); pen.putImageData(frame, 0, 0); } };
    shows.set(name, s);
    seen.observe(canvas);
    requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.remove("new")));
  }
  if (s.canvas.parentElement !== holder) {
    holder.querySelector(".picMove")?.remove();
    const still = holder.querySelector(":scope>img,:scope>svg");
    if (still) still.after(s.canvas); else holder.prepend(s.canvas);
    s.paint(clock);
    s.seen = true;
  }
  run();
}

async function place(holder) {
  if (holder.classList.contains("scene")) {
    const svg = holder.querySelector(":scope>svg");
    if (!svg) return;
    const drawing = got.sunset ??= tools.sunset([...svg.querySelectorAll("rect")].map(r => [...["x", "y", "width", "height"].map(n => +r.getAttribute(n)), r.getAttribute("fill")])) || {};
    const calm = !!holder.closest(".layout");
    if (drawing.draw) show("sunset" + calm, holder, () => ({ ...drawing, draw: (out, t) => drawing.draw(out, t, calm) }), calm ? 7 : pace);
    return;
  }
  const box = holder.getBoundingClientRect(), { width: w, height: h } = tools.size;
  if (!box.width) return;
  // The harbour is a cut-out of the same picture: 249.8% wide, from the right edge, and the same top at every size.
  const harbour = holder.classList.contains("lvMap"), cut = w / 2.498;
  const part = harbour ? [Math.floor(w - cut), 256, Math.ceil(cut), Math.round(cut * box.height / box.width)] : [0, 0, w, h];
  const fine = slow < 1 && box.width * devicePixelRatio > part[2] * 1.6 ? 2 : 1;
  const name = [harbour, fine, part[3]].join(), ready = got["island" + fine + "made"] ||= await island(fine);
  if (!holder.isConnected || !wanted()) return;
  show(name, holder, () => { const view = ready.view(...part); return { width: view.width, height: view.height, draw: (out, t) => ready.draw(out, view, t) }; });
  if (harbour) Object.assign(shows.get(name).canvas.style, { left: (part[0] - (w - cut)) / cut * 100 + "%", width: part[2] / cut * 100 + "%" });
}

// A device that needs long for a picture gets a simpler one and half as many steps, and in the end a still one.
let slow = 0;
function weigh(s, ms) {
  s.cost += ms;
  if (++s.drawn % 24) return;
  const each = s.cost / 24;
  s.cost = 0;
  if (slow && each > 55) return giveUp();
  if (slow || each < 26) return;
  slow = 1;
  if (!got.island2) { for (const one of shows.values()) one.pace = 6; return; }
  delete got.island2; delete got.island2made;
  for (const one of shows.values()) one.canvas.remove();
  shows.clear();
  look();
}

function step(now) {
  waiting = 0;
  const pass = Math.max(0, Math.min(100, now - before));
  before = now;
  clock += pass / 1000;
  for (const s of shows.values()) if (s.seen && s.canvas.isConnected && now - s.last > 1000 / s.pace - 6) {
    s.last = now;
    const from = performance.now();
    s.paint(clock);
    weigh(s, performance.now() - from);
  }
  run();
}
function run() {
  if (waiting || !tools || ![...shows.values()].some(s => s.seen && s.canvas.isConnected)) return;
  if (performance.now() - before > 200) before = performance.now();
  waiting = requestAnimationFrame(step);
}

/* ---------- on and off ---------- */

const glyph = on => `<span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">${on ? '<path d="M3 2h3v10H3zM8 2h3v10H8z"/>' : '<path d="M4 1.6v10.8L12.4 7z"/>'}</svg></span>`;
function button(map) {
  let b = map.querySelector(".picButton");
  if (!b) {
    b = Object.assign(document.createElement("button"), { type: "button", className: "picButton", onclick: () => choose(!wanted()) });
    map.append(b);
  }
  const on = wanted(), label = on ? "Stop the moving pictures" : "Let the pictures move";
  if (b.dataset.on === String(on)) return;
  b.dataset.on = on;
  b.innerHTML = glyph(on);
  b.title = label;
  b.setAttribute("aria-label", label);
}
function stop() {
  root.classList.remove("picMoving");
  for (const s of shows.values()) s.canvas.remove();
}
// No connection, a slow device, or a browser that doesn't let a page read its own pictures. They stay still.
let failed = false;
function giveUp() {
  failed = true;
  stop();
  main.querySelectorAll(".picButton").forEach(b => b.remove());
}
async function look() {
  if (failed) return;
  const maps = [...main.querySelectorAll(".map")], all = [...maps, ...main.querySelectorAll(".scene")];
  maps.forEach(button);
  if (!wanted()) return stop();
  root.classList.add("picMoving");
  if (!all.length) return;
  try {
    tools ??= await import("./pictures.js");
    await Promise.all(all.map(place));
  } catch { giveUp(); }
}
function choose(on) {
  // What the device asks for needs no note. Only a different wish is kept.
  localStorage.removeItem(key);
  if (wanted() !== on) localStorage.setItem(key, on ? "on" : "off");
  look();
}
less.addEventListener("change", look);

// Called each time Settings opens.
function settings(dialog) {
  if (failed) return;
  dialog.querySelector(".themeGroup:not(.nativeGroup)+small")?.insertAdjacentHTML("afterend", `<label class="livOption"><input type="checkbox" id="picMotion" ${wanted() ? "checked" : ""}>Animate the pictures</label>${less.matches ? "<small>Your device asks for less motion, so the pictures stay still unless you tick this.</small>" : ""}`);
  const box = dialog.querySelector("#picMotion");
  if (box) box.onchange = () => choose(box.checked);
}
window.danskdagMotion = { settings };

// A screen is drawn in one go, and its canvas is there before the next picture on the display.
function begin() {
  const pictures = ".map,.scene";
  new MutationObserver(list => {
    if (list.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches(pictures) || n.querySelector(pictures))))) look();
  }).observe(main, { childList: true, subtree: true });
  let later;
  addEventListener("resize", () => { clearTimeout(later); later = setTimeout(look, 250); });
  look();
}
const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(begin, { timeout: 2500 });
if (document.readyState === "complete") soon(); else addEventListener("load", soon, { once: true });
