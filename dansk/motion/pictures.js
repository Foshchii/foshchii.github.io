// Draws the moving parts of Danskdag's two pictures: the island with its harbour, and the castle at sunset.
//
// Everything that moves is taken from the picture itself: the water slides along the water that is there, the boats and
// the mill's sails are cut out and put back a little further on. Nothing here knows about the page (see motion.js), so a
// frame can also be drawn outside a browser: island(...).draw(out, view, seconds).
//
// The island is 768 × 512 picture points. mask.webp says what each point is, and plates.webp holds the sea and the grass
// behind the things that leave their place. `fine` is 2 when the screen shows more detail than 768 points across.

const W = 768, H = 512;
const LAND = 0, SEA = 1, CALM = 2, GLITTER = 3, BOAT = 4, SHIP = 5, SAIL = 6, MILL = 7, FLAG = 8, WHEAT = 9;
// Where each part of plates.webp belongs, in the picture's own 1536 × 1024: x, y, width, height, then its place in the file.
export const plates = [[1146, 206, 166, 174, 0, 0], [202, 46, 104, 70, 166, 0], [1434, 112, 84, 84, 0, 174], [358, 928, 80, 86, 84, 174], [1290, 898, 112, 106, 166, 70]];
export const size = { width: W, height: H };

const { sin, cos, round, floor, ceil, abs, min, max, hypot, PI } = Math;
const TAU = PI * 2;
const pack = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const mod = (a, n) => ((a % n) + n) % n;
// The same numbers on every visit, so a picture that is drawn again carries on where it was.
const hash = (a, b = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

// Puts one colour over another that may be see-through.
function over(under, r, g, b, a) {
  const ua = (under >>> 24) / 255;
  if (!ua) return (round(a * 255) << 24 | b << 16 | g << 8 | r) >>> 0;
  const all = a + ua * (1 - a), k = a / all;
  const c = at => { const u = under >>> at & 255; return u; };
  return (round(all * 255) << 24 | round(c(16) + (b - c(16)) * k) << 16 | round(c(8) + (g - c(8)) * k) << 8 | round(c(0) + (r - c(0)) * k)) >>> 0;
}
function lighter(colour, by) {
  const c = at => max(0, min(255, (colour >>> at & 255) + by));
  return (colour & 0xff000000 | c(16) << 16 | c(8) << 8 | c(0)) >>> 0;
}
// Soft, wide spots of 0 to 1.
function clouds(cell, seed) {
  return (x, y) => {
    const gx = x / cell, gy = y / cell, x0 = floor(gx), y0 = floor(gy), fx = ease(gx - x0), fy = ease(gy - y0);
    const v = (i, j) => hash(x0 + i + seed * 131, y0 + j);
    return (v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fy) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fy;
  };
}

/* ---------- the island ---------- */

// In the picture's own 1536 × 1024. Boats: the box to cut out, how far they sail to the left and right, seconds one way.
const sailing = [
  { box: [240, 46, 300, 98], left: -168, right: 12, way: 46, start: 41 },
  { box: [1450, 112, 1508, 170], left: -4, right: 100, way: 30, start: 12 },
  { box: [372, 926, 432, 986], left: -62, right: 44, way: 30, start: 20 },
  { box: [1324, 898, 1394, 976], left: -176, right: 108, way: 62, start: 44 }
];
const moored = [[1056, 698, 1150, 798], [1248, 700, 1358, 800]];
const hub = [1227, 298.5], reach = 112;
const chimneys = [[681, 364], [896, 372], [672, 662], [297, 682], [1068, 606], [1345, 602]];
const lamp = [231, 607];
// The crowns of the trees: middle, half width, half height.
const trees = [[115, 275, 58, 38], [210, 338, 46, 34], [412, 262, 38, 28], [482, 316, 54, 48], [490, 163, 68, 42], [190, 512, 24, 42], [228, 492, 24, 46], [270, 485, 28, 48], [310, 508, 18, 34], [334, 524, 14, 26],
  [172, 414, 22, 26], [208, 236, 20, 28], [232, 240, 18, 32], [345, 108, 24, 44], [372, 100, 20, 44], [398, 95, 20, 44], [438, 78, 32, 52], [415, 125, 26, 36], [378, 150, 16, 26], [518, 90, 18, 30], [548, 112, 20, 30],
  [283, 180, 18, 30], [310, 184, 16, 24], [155, 128, 22, 20], [188, 142, 20, 24], [612, 24, 30, 20], [585, 75, 24, 22], [1065, 75, 56, 42], [1152, 130, 42, 30], [1140, 212, 52, 34], [1250, 183, 26, 22], [1285, 50, 28, 18],
  [1150, 48, 16, 32], [1176, 48, 16, 32], [1205, 48, 16, 34], [1232, 48, 16, 34], [962, 350, 32, 30], [1014, 372, 26, 30], [1103, 338, 28, 20], [1364, 398, 34, 26], [1342, 266, 28, 24], [520, 488, 42, 38], [1025, 488, 50, 38],
  [385, 653, 54, 40], [485, 698, 50, 36], [953, 588, 30, 22], [878, 670, 48, 38], [935, 664, 28, 30], [152, 688, 30, 26], [870, 880, 16, 28], [910, 868, 16, 32], [935, 842, 18, 34], [968, 852, 18, 36], [994, 850, 20, 42], [1018, 872, 14, 26], [950, 903, 20, 24],
  [1420, 515, 18, 36], [1448, 508, 18, 34], [1480, 498, 24, 46], [1352, 590, 40, 22], [1458, 640, 26, 32], [590, 330, 40, 22], [680, 238, 18, 12], [768, 224, 14, 18], [877, 224, 14, 18], [963, 240, 16, 12], [705, 290, 16, 14], [934, 306, 18, 16]];
// Where trees and towers stand in front of the sea: the water there is far behind them, so no surf runs up to them.
const behind = [[120, 0, 490, 128], [560, 0, 1010, 100], [1130, 0, 1250, 62], [1440, 440, 1536, 548]];
// Three gulls cross in a loose group, then the sky is empty for a while. From, to, seconds under way, first seen at.
const flocks = [
  { from: [-40, 640], to: [1580, 90], way: 58, every: 92, start: 4, birds: [[0, 0], [-34, 14], [-22, -24]] },
  { from: [1580, 560], to: [860, 1060], way: 34, every: 71, start: 27, birds: [[0, 0], [30, 18]] },
  { from: [1120, 1060], to: [1590, 640], way: 30, every: 64, start: 2, birds: [[0, 0], [-26, 16]] }
];
// A gull seen from above and the side: wings up, level, down. # is white, + is grey, @ is the beak.
const gull = [["#.......#", "+#.....#+", ".+##.##+.", "...###@.."], [".........", "###...###", "+++###+++", "...+##@.."], [".........", "..#####..", "###+##@##", "+.......+"]];

// Made in steps of a few milliseconds with a rest() between them, so that the page stays quick while it is prepared.
export async function island({ picture, clean, mask, fine = 1, rest = () => {} }) {
  const g = fine, FW = W * g, points = W * H;
  const cls = new Uint8Array(points);
  // Lossless, so the values come back as they were saved. A browser that scrambles what a page reads from a canvas
  // (a privacy setting) gives something else: then the picture stays still.
  let odd = 0;
  for (let i = 0; i < points; i++) { cls[i] = mask[i] / 20 | 0; if (cls[i] > WHEAT || abs(mask[i] % 20 - 8) > 3) odd++; }
  if (odd > 50) return null;

  // One layer for each of the 1 or 4 dots that make up a picture point.
  const layers = async from => {
    if (g === 1) return [from];
    const all = [];
    for (let n = 0; n < g * g; n++) {
      const dx = n % g, dy = n / g | 0, out = new Uint32Array(points);
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) out[i] = from[(y * g + dy) * FW + x * g + dx];
      all.push(out);
      await rest();
    }
    return all;
  };
  await rest();
  const base = await layers(clean), first = await layers(picture);

  /* what can be cut out */
  const boats = sailing.map(({ box, ...way }) => {
    const [x0, y0, x1, y1] = box.map(v => v / 2 * g), w = x1 - x0, h = y1 - y0, dots = new Uint32Array(w * h);
    let keel = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (cls[((y0 + y) / g | 0) * W + ((x0 + x) / g | 0)] === BOAT) { dots[y * w + x] = picture[(y0 + y) * FW + x0 + x]; keel = y + 1; }
    return { ...way, x0, y0, w, h: keel, dots };
  });
  const sailCls = (x, y) => cls[y * W + x] === SAIL;
  for (let i = 0; i < points; i++) if (cls[i] === BOAT) cls[i] = SEA;

  /* the sea: how far each point is from land, and which way is out to sea */
  const wet = c => c === SEA || c === GLITTER;
  const shore = new Uint8Array(points).fill(60);
  for (let i = 0; i < points; i++) { const c = cls[i]; if (!wet(c) && c !== CALM && c !== SHIP && c !== FLAG) shore[i] = 0; }
  await rest();
  const near = (i, j, by) => { if (shore[j] + by < shore[i]) shore[i] = shore[j] + by; };
  // Distances in thirds of a point: 3 to a side, 4 to a corner.
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (shore[i]) {
    if (x) near(i, i - 1, 3);
    if (y) { near(i, i - W, 3); if (x) near(i, i - W - 1, 4); if (x < W - 1) near(i, i - W + 1, 4); }
  }
  await rest();
  for (let y = H - 1, i = points - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--, i--) if (shore[i]) {
    if (x < W - 1) near(i, i + 1, 3);
    if (y < H - 1) { near(i, i + W, 3); if (x < W - 1) near(i, i + W + 1, 4); if (x) near(i, i + W - 1, 4); }
  }

  const drift = clouds(34, 1), swell = clouds(52, 2), lap = clouds(30, 3);
  const rim = new Uint8Array(points);
  for (let i = 0; i < points; i++) rim[i] = i % W < 10 || i % W >= W - 10 ? 1 : 0;
  const open = [], beach = [], calm = [], glow = [], ship = [[], []], flag = [], wheat = [], mill = [];
  // When each point of the sea changes, what it takes to change it, and which wave it belongs to.
  const when = new Uint8Array(points), grain = new Uint8Array(points), wave = new Uint8Array(points), back = new Uint8Array(points), out = new Int16Array(points);
  for (let y = 0, i = 0; y < H; y++) {
    if (y % 64 === 0) await rest();
    const slip = floor(hash(y, 5) * 8), late = hash(y, 9) * 22;
    for (let x = 0; x < W; x++, i++) {
      const c = cls[i];
      if (c === LAND) continue;
      // Short level strokes, like the ones in the picture.
      grain[i] = hash(y, 40 + ((x + slip) / (3 + y % 3) | 0)) * 255;
      if (wet(c)) {
        when[i] = drift(x, y * 1.6) * 620 + late;
        let nx = 0, ny = 0;
        if (shore[i] <= 30) {
          wave[i] = lap(x, y) * 512;
          for (let r = 1; r <= 5; r += 2) {
            nx += (shore[x + r < W ? i + r : i]) - (shore[x - r >= 0 ? i - r : i]);
            ny += (shore[y + r < H ? i + r * W : i]) - (shore[y - r >= 0 ? i - r * W : i]);
          }
          const l = hypot(nx, ny) || 1;
          out[i] = round(nx / l) + round(ny / l) * W;
        }
        const far = ny / (hypot(nx, ny) || 1) < -.4 || behind.some(([l, t, r, b]) => x * 2 > l && x * 2 < r && y * 2 > t && y * 2 < b);
        if (c === GLITTER) glow.push(i);
        else if (shore[i] <= 30 && !far) beach.push(i);
        else {
          if (far) back[i] = 1;
          wave[i] = (x * .011 + y * .034 + swell(x, y) * .9) * 256;
          open.push(i);
        }
      } else if (c === CALM) calm.push(i);
      else if (c === SHIP) ship[x * 2 > 1200 ? 1 : 0].push(i);
      else if (c === FLAG) flag.push(i);
      else if (c === WHEAT) wheat.push(i);
      else mill.push(i);
    }
  }
  await rest();
  // The sun on the water: which points are gold, and what the water beside them looks like.
  const gold = new Uint8Array(points), spark = new Uint8Array(points), beside = new Int32Array(points);
  const isGold = c => { const r = c & 255, gr = c >> 8 & 255, b = c >> 16 & 255; return r > 72 && r > b * 1.06 && gr > b * .85; };
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (cls[i] === GLITTER && base.some(layer => isGold(layer[i]))) { gold[i] = 1; spark[i] = hash((x + hash(y >> 1, 8) * 9) / 6 | 0, 900 + (y >> 1)) * 255; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (gold[i]) {
    beside[i] = i;
    for (let r = 1; r < 26; r++) {
      const j = [r, -r, r * W, -r * W].map(d => i + d).find((j, n) => j >= 0 && j < points && (n > 1 || (j / W | 0) === y) && cls[j] === GLITTER && !gold[j]);
      if (j !== undefined) { beside[i] = j; if (r > 6) gold[i] = 2; break; }
    }
  }
  await rest();
  const deep = open.filter(i => shore[i] > 42);
  // Where a stroke can slide without a look at where it comes from.
  const free = new Uint8Array(points);
  for (const i of open) if (shore[i] >= 50 && !rim[i] && i > 4 * W && i < points - 4 * W && [-8, 8, -8 - 2 * W, 8 + 2 * W].every(d => wet(cls[i + d]))) free[i] = 1;
  const crowns = trees.map(([x, y, rx, ry], n) => {
    const rows = [];
    for (let v = -ry; v <= ry * .8; v += 2) {
      const half = rx * Math.sqrt(1 - (v / ry) ** 2) / 2 + 1, row = round((y + v) / 2);
      if (row >= 0 && row < H) rows.push([row, max(1, round(x / 2 - half)), min(W - 2, round(x / 2 + half)), (ry * .8 - v) / (ry * 1.8)]);
    }
    return { rows, n, x, y };
  });

  // A view is the part of the picture that is on the screen: x, y, width and height in picture points.
  function view(x0 = 0, y0 = 0, w = W, h = H) {
    const inside = list => Int32Array.from(list.filter(i => { const x = i % W, y = i / W | 0; return x >= x0 && x < x0 + w && y >= y0 && y < y0 + h; }));
    const spot = list => list.map(i => ((i / W | 0) - y0) * g * w * g + (i % W - x0) * g);
    const part = list => { const at = inside(list); return { at, to: spot(at) }; };
    // The water is drawn in two turns, the even rows and then the odd ones: each row has strokes of its own, so nobody
    // sees it, and it is half the work.
    const turns = list => [0, 1].map(odd => part(list.filter(i => (i / W & 1) === odd)));
    return { x0, y0, w, h, width: w * g, height: h * g, water: new Uint32Array(w * g * h * g), turn: 0, open: turns(open.filter(i => free[i])), edge: turns(open.filter(i => !free[i])), beach: turns(beach), calm: turns(calm), glow: turns(glow), ship: ship.map(part), flag: part(flag), wheat: part(wheat), mill: part(mill),
      crowns: crowns.filter(c => c.rows.some(([y, a, b]) => y >= y0 && y < y0 + h && b > x0 && a < x0 + w)) };
  }

  // What is being drawn on: the dots, how many go in a row and a column, and where the view begins.
  let out32, stride, tall, ox, oy;
  // Everything that is always covered: the points of a list, each taken from another point.
  const put = g === 1
    ? (o, from, s) => { out32[o] = from[0][s]; }
    : (o, from, s) => { out32[o] = from[0][s]; out32[o + 1] = from[1][s]; out32[o + stride] = from[2][s]; out32[o + stride + 1] = from[3][s]; };
  const tint = g === 1
    ? (o, by) => { out32[o] = lighter(out32[o], by); }
    : (o, by) => { out32[o] = lighter(out32[o], by); out32[o + 1] = lighter(out32[o + 1], by); out32[o + stride] = lighter(out32[o + stride], by); out32[o + stride + 1] = lighter(out32[o + stride + 1], by); };
  // One dot of the screen, and one picture point, for the things that move over the picture.
  const dot = (X, Y, r, gr, b, a, sea) => {
    X -= ox; Y -= oy;
    if (X < 0 || Y < 0 || X >= stride || Y >= tall) return;
    const o = Y * stride + X, c = cls[((Y + oy) / g | 0) * W + ((X + ox) / g | 0)];
    if (sea && !wet(c)) return;
    out32[o] = a >= 1 ? pack(r, gr, b) : over(out32[o], r, gr, b, a);
  };
  const point = (x, y, r, gr, b, a, sea) => { for (let j = 0; j < g; j++) for (let k = 0; k < g; k++) dot(x * g + k, y * g + j, r, gr, b, a, sea); };

  const swayAt = (y, t) => round(1.5 * sin(y * .82 + t * 1.9) + .9 * sin(y * .33 - t * 1.25));
  const slide = new Int32Array(256), other = new Int32Array(256), share = new Uint8Array(256), light = new Int8Array(256), twinkle = new Uint8Array(256), surf = new Int8Array(256), line = new Float32Array(256);
  const half = (a, b) => (0xff000000 | (a >>> 1 & 0x7f7f7f) + (b >>> 1 & 0x7f7f7f)) >>> 0;
  const flow = i => {
    const n = when[i], s = i - (grain[i] < share[n] ? slide[n] : other[n]);
    if (rim[i] && abs(s % W - i % W) > 20) return i;
    return s >= 0 && s < points && shore[s] > (back[s] ? 6 : 14) && wet(cls[s]) ? s : i;
  };
  // The swell: a trough, still water, the slope, the shoulder and the crest of a wave. How many strokes, and how much lighter.
  const need = [80, 0, 140, 70, 105], more = [-9, 0, 9, 16, 34];
  const shine = (i, o) => { const l = light[wave[i]]; if (l && grain[i] > need[l + 1]) tint(o, more[l + 1]); };
  // One turn of the water: odd is 0 for the even rows and 1 for the odd ones.
  function sea(v, t, odd) {
    /* open sea: each stroke slides along with the wind, fades into the next one and starts again */
    for (let n = 0; n < 256; n++) {
      const p = mod(n / 256 + t / 7, 1), q = mod(p + .5, 1), far = k => round((k - .5) * 15) + round((k - .5) * 4) * W;
      slide[n] = far(p); other[n] = far(q); share[n] = (1 - abs(2 * p - 1)) * 255;
      const s = sin((n / 256 - t / 9) * TAU);
      light[n] = s > .94 ? 3 : s > .78 ? 2 : s > .5 ? 1 : s < -.78 ? -1 : 0;
    }
    for (let k = 0, { at, to } = v.open[odd]; k < at.length; k++) {
      const i = at[k], n = when[i];
      put(to[k], base, i - (grain[i] < share[n] ? slide[n] : other[n]));
      shine(i, to[k]);
    }
    for (let k = 0, { at, to } = v.edge[odd]; k < at.length; k++) { put(to[k], base, flow(at[k])); shine(at[k], to[k]); }

    /* the sun on the water twinkles: each glint fades, rests and comes back */
    for (let n = 0; n < 256; n++) { const s = sin(t * (.8 + n % 7 * .13) + n * 1.7); twinkle[n] = s < -.72 ? 0 : s < -.42 ? 1 : s > .84 ? 3 : 2; }
    for (let k = 0, { at, to } = v.glow[odd]; k < at.length; k++) {
      const i = at[k], o = to[k];
      if (!gold[i]) { const s = flow(i); put(o, base, gold[s] ? i : s); continue; }
      const lit = max(twinkle[spark[i]], gold[i] - 1), s = i - round(sin((i / W | 0) * .9 + t * 1.3) * .9), from = gold[s] ? s : i;
      put(o, base, lit ? from : beside[i]);
      if (lit === 1) { const q = beside[i]; out32[o] = half(out32[o], base[0][q]); if (g > 1) { out32[o + 1] = half(out32[o + 1], base[1][q]); out32[o + stride] = half(out32[o + stride], base[2][q]); out32[o + stride + 1] = half(out32[o + stride + 1], base[3][q]); } }
      else if (lit > 2) tint(o, 32);
    }

    /* the shore: a line of foam comes in, and the surf runs up and back */
    for (let n = 0; n < 256; n++) { const p = mod(n / 256 + t / 5.5, 1); surf[n] = round(sin(p * TAU) * 3); line[n] = 27 - 27 * p; }
    for (let k = 0, { at, to } = v.beach[odd]; k < at.length; k++) {
      const i = at[k], o = to[k], n = wave[i], d = shore[i];
      const go = round(surf[n] * (1 - d / 33)), s = i - go * out[i];
      if (s < 0 || s >= points || !wet(cls[s])) { put(o, base, i); if (go > 0 && d < 7) tint(o, 26); }
      else put(o, base, s);
      const far = abs(d - line[n]);
      if (far < 2.1 && d > 4 && grain[i] > 84) { const a = (27 - d) / 27 * .55 + .22; for (let j = 0; j < g; j++) for (let m = 0; m < g; m++) { const q = o + j * stride + m; out32[q] = over(out32[q], 196, 236, 232, a); } }
    }

    /* the harbour and the moat: the reflections sway */
    let rowOf = -1, by = 0;
    for (let k = 0, { at, to } = v.calm[odd]; k < at.length; k++) {
      const i = at[k], y = i / W | 0;
      if (y !== rowOf) { rowOf = y; by = swayAt(y, t); }
      const s = i - by;
      put(to[k], base, cls[s] === CALM ? s : i);
    }
  }

  function draw(dots, v, t) {
    stride = v.width; tall = v.height; ox = v.x0 * g; oy = v.y0 * g;
    out32 = v.water;
    if (!v.turn) sea(v, t, 1);
    sea(v, t, v.turn++ & 1);
    dots.set(v.water);
    out32 = dots;

    /* wavelets that rise, run a little and sink again */
    for (let n = 0; n < 150; n++) {
      const c = t / 3.4 + hash(n, 3), turn = floor(c), u = c - turn, i = deep[hash(n, turn + 11) * deep.length | 0], y = i / W | 0, x = i % W + round(u * 6);
      if (x < v.x0 - 12 || x > v.x0 + v.w + 12 || y < v.y0 - 2 || y > v.y0 + v.h + 2) continue;
      const up = sin(u * PI), half = round(1 + up * (2.6 + hash(n, 4) * 2.6)), a = up * .74;
      for (let d = -half; d <= half; d++) { const end = abs(d) > half - 2; point(x + d, y + (end ? 1 : 0), 132, 208, 198, end ? a * .6 : a, true); if (!end) point(x + d, y + 1, 0, 52, 66, a * .45, true); }
    }

    /* the ships at the quay rise and fall */
    moored.forEach(([, top, , foot], n) => {
      const rise = round(sin(t * .95 + n * 2.1) * .95) * W, lean = sin(t * .62 + n * 1.4) * 1.5, { at, to } = v.ship[n];
      for (let k = 0; k < at.length; k++) {
        const i = at[k], y = (i / W | 0) * 2;
        put(to[k], first, i - rise - round(lean * (foot - 22 - y) / (foot - top)));
      }
    });

    /* the flag over the castle */
    for (let k = 0, { at, to } = v.flag; k < at.length; k++) {
      const i = at[k], u = i % W - 424, a = min(1, u / 7), turn = u * .42 - t * 4.2, s = i - round(a * 1.35 * sin(turn)) * W;
      put(to[k], first, s);
      const c = first[0][s];
      if ((c & 255) > 130) { const shade = round(a * 20 * cos(turn)); tint(to[k], shade); }
    }

    /* the wind goes over the fields */
    for (let k = 0, { at, to } = v.wheat; k < at.length; k++) {
      const i = at[k], x = i % W, y = i / W | 0, s = sin(x * .085 + y * .05 - t * 1.15 + sin(y * .2) * .5), bend = s > .45 ? 1 : 0;
      put(to[k], first, cls[i - bend] === WHEAT ? i - bend : i);
      if (bend) tint(to[k], s > .8 ? 20 : 11);
    }

    /* and through the trees: a crown leans by one point at most, its top first */
    for (const { rows, n, x } of v.crowns) {
      const gust = .55 + .6 * sin(t * .42 - x * .0042), turn = t * (1.05 + n % 5 * .07) + n * 1.9;
      for (const [y, a, b, up] of rows) {
        const lean = round(sin(turn + y * .07) * gust * (up * 1.1 + .12));
        if (!lean || y < v.y0 || y >= v.y0 + v.h) continue;
        for (let px = max(a, v.x0); px <= min(b, v.x0 + v.w - 1); px++) {
          const i = y * W + px, c = cls[i];
          if (c !== LAND || cls[i - lean] !== LAND) continue;
          const o = (y - v.y0) * g * stride + (px - v.x0) * g;
          put(o, first, i - lean);
        }
      }
    }

    /* the mill */
    for (let k = 0, { at, to } = v.mill; k < at.length; k++) put(to[k], base, at[k]);
    {
      const cx = hub[0] / 2 * g, cy = hub[1] / 2 * g, r = reach / 2 * g;
      if (cx + r > ox && cx - r < ox + stride && cy + r > oy && cy - r < oy + v.height) {
        const turn = t * TAU / 30, c = cos(turn), s = sin(turn);
        for (let Y = floor(cy - r); Y <= cy + r; Y++) for (let X = floor(cx - r); X <= cx + r; X++) {
          const dx = X + .5 - cx, dy = Y + .5 - cy;
          if (dx * dx + dy * dy > r * r) continue;
          const sx = floor(cx + dx * c + dy * s), sy = floor(cy - dx * s + dy * c);
          if (!sailCls(sx / g | 0, sy / g | 0)) continue;
          const px = X - ox, py = Y - oy;
          if (px < 0 || py < 0 || px >= stride || py >= tall) continue;
          const o = py * stride + px;
          out32[o] = picture[sy * FW + sx];
        }
      }
    }

    /* the lamp of the lighthouse breathes */
    {
      const lx = lamp[0] / 2, ly = lamp[1] / 2, strong = .5 + .5 * sin(t * TAU / 6);
      for (let y = -17; y <= 17; y++) for (let x = -19; x <= 19; x++) {
        const d = hypot(x / 19, y / 17);
        if (d < 1 && (x + y & 1 || d < .6)) point(floor(lx + x), floor(ly + y), 255, 222, 128, (1 - d) ** 1.5 * (.1 + .3 * strong));
      }
    }

    /* smoke from the chimneys */
    chimneys.forEach(([cx, cy], n) => {
      if (cx / 2 < v.x0 - 16 || cx / 2 > v.x0 + v.w + 4 || cy / 2 < v.y0 - 4 || cy / 2 > v.y0 + v.h + 30) return;
      for (let k = 0; k < 6; k++) {
        const c = t / 6.6 + k / 6 + n * .37, turn = floor(c), u = c - turn, r = 1.3 + u * 3.4;
        const x = cx / 2 + u * u * 11 + sin(u * 5 + turn + n) * 1.2, y = cy / 2 - u * 21, a = (u < .12 ? u / .12 : 1 - (u - .12) / .88) * .72;
        for (let j = -ceil(r); j <= ceil(r); j++) for (let i = -ceil(r); i <= ceil(r); i++) {
          const d = hypot(i, j) / r;
          if (d <= 1) point(round(x + i), round(y + j), j > 0 && d > .5 ? 205 : 238, j > 0 && d > .5 ? 200 : 234, j > 0 && d > .5 ? 204 : 228, a * (d > .75 ? .55 : 1));
        }
      }
    });

    /* boats sail out, go about and come back */
    boats.forEach((b, n) => {
      const turn = 2.4, all = 2 * (b.way + turn), at = mod(t + b.start, all), L = b.left / 2 * g, R = b.right / 2 * g;
      const trip = s => { const u = s / b.way, k = .09; return u < k ? u * u / (2 * k * (1 - k)) : u > 1 - k ? 1 - (1 - u) ** 2 / (2 * k * (1 - k)) : (u - k / 2) / (1 - k); };
      let x, heading, speed = 1;
      if (at < b.way) { x = L + (R - L) * trip(at); heading = 1; speed = ease(min(at, b.way - at) / 5); }
      else if (at < b.way + turn) { x = R; heading = cos((at - b.way) / turn * PI); speed = 0; }
      else if (at < all - turn) { const s = at - b.way - turn; x = R - (R - L) * trip(s); heading = -1; speed = ease(min(s, b.way - s) / 5); }
      else { x = L; heading = -cos((at - all + turn) / turn * PI); speed = 0; }
      const rise = sin(t * 1.25 + n * 1.7), X0 = round(b.x0 + x), Y0 = b.y0 + round(rise * .8 * g), mid = b.w / 2, foot = Y0 + b.h;
      if (X0 + b.w + 60 * g < ox || X0 - 60 * g > ox + stride || foot + 16 * g < oy || Y0 > oy + v.height) return;
      const wide = max(.16, abs(heading)), side = heading < 0 ? -1 : 1;
      const px = (X0 + mid) / g, py = foot / g - 2, half = b.w / g / 2 * wide - 2;
      // Reflection, wake, then the boat itself.
      for (let j = 2; j < 11; j++) for (let i = -5; i <= 5; i++)
        if (hash(j, 70 + (i + 9) / 3 | 0) > .42 + j * .03 && j % 2) point(floor(px + i + swayAt(j * 3 + n, t)), floor(py + j + 1), 212, 190, 150, .42 - j * .025, true);
      for (let k = 0; k < 24; k++) {
        const a = speed * (1 - k / 24), x = floor(px - side * (half + k)), old = floor(k + t * 2.6);
        if (hash(old, 21) > .3) point(x, floor(py - 1 + k * .22), 236, 248, 248, a * .85, true);
        if (hash(old, 22) > .42) point(x, floor(py + 1 + k * .42), 190, 232, 230, a * .7, true);
      }
      for (let i = floor(-half); i <= half; i++) if (hash(i + floor(t * 1.6) * 3, 30) > .3) point(floor(px + i), floor(py + (abs(i) > half - 3 ? 0 : 1)), 232, 246, 248, .55 + .3 * speed, true);
      for (let k = 0; k < 4; k++) if (hash(floor(t * 3) + k, 33) > .4) point(floor(px + side * (half + k)), floor(py - 1 + k * .5), 226, 244, 246, .7 * speed, true);
      for (let y = 0; y < b.h; y++) for (let d = -floor(mid * wide); d < mid * wide; d++) {
        const from = floor(mid + d / wide * side), c = from >= 0 && from < b.w ? b.dots[y * b.w + from] : 0;
        if (c) dot(X0 + round(mid) + d, Y0 + y, c & 255, c >> 8 & 255, c >> 16 & 255, 1);
      }
    });

    /* gulls */
    for (const f of flocks) {
      const s = mod(t + f.start, f.every);
      if (s > f.way) continue;
      const u = s / f.way, x = f.from[0] + (f.to[0] - f.from[0]) * u, y = f.from[1] + (f.to[1] - f.from[1]) * u - sin(u * PI) * 46, flip = f.to[0] < f.from[0];
      f.birds.forEach(([dx, dy], n) => {
        const beat = mod(t * .9 + n * .37, 3.2), pose = gull[beat > 1.9 ? 1 : [0, 1, 2, 1][floor(beat * 6.3) % 4]];
        const bx = floor((x + dx + sin(t * .5 + n) * 6) / 2), by = floor((y + dy + sin(t * .8 + n * 2) * 5) / 2);
        pose.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ".") { const at = flip ? 8 - i : i; point(bx + at, by + j, ...(c === "#" ? [252, 252, 248] : c === "+" ? [150, 164, 184] : [240, 160, 60]), 1); } }));
      });
    }
  }
  return { view, draw };
}

/* ---------- the castle at sunset ---------- */

// Takes the rectangles of the drawing in the order they are painted (see landscape() in index.html) and tells its parts
// apart by colour and place. If the drawing has changed too much for that, it answers null and the picture stays still.
export function sunset(shapes) {
  const WIDE = 320, HIGH = 84, rgb = c => pack(parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16));
  const list = shapes.map(([x, y, w, h, c]) => ({ x, y, w, h, c: rgb(c), name: c.slice(1).toLowerCase() }));
  const lake = list.findIndex(s => s.w === WIDE && s.y === 53), strokes = [];
  let next = lake + 1;
  while (list[next]?.h === 1 && list[next].w <= 7 && list[next].y >= 53 && ["ffbe9f", "8a73c4", "494995"].includes(list[next].name)) strokes.push(list[next++]);
  const sky = list.slice(0, lake), puffs = sky.filter(s => s.name === "ffd4be"), stars = sky.filter(s => s.w === 1 && s.h === 1 && s.name === "fff4ca");
  const front = list.slice(next), birds = front.slice(-9), banner = front.filter(s => s.name === "e93954" || (s.name === "fffaf0" && s.x >= 256 && s.x + s.w <= 266 && s.y < 10));
  if (lake < 0 || strokes.length < 300 || puffs.length % 3 || puffs.length < 9 || birds.some(s => s.name !== "473767") || banner.length !== 3) return null;
  const clouds = puffs.reduce((all, s, i) => (i % 3 ? all.at(-1).push(s) : all.push([s]), all), []);
  const loose = new Set([...puffs, ...stars, ...birds, ...banner]);
  const fill = (to, s, x = s.x, y = s.y, c = s.c) => { for (let j = max(0, y); j < min(HIGH, y + s.h); j++) for (let i = max(0, x); i < min(WIDE, x + s.w); i++) to[j * WIDE + i] = c; };
  const paint = some => { const layer = new Uint32Array(WIDE * HIGH); some.filter(s => !loose.has(s)).forEach(s => fill(layer, s)); return layer; };
  const hills = sky.findIndex(s => s.name === "a474b1" || s.name === "635caa"), air = paint(sky.slice(0, hills)), land = paint([...sky.slice(hills), list[lake]]), near = paint(front);
  const windows = front.filter(s => s.name === "ffda85" && s.w === 2 && s.h === 3).filter((_, i) => hash(i, 77) > .72);
  const lay = (to, layer) => { for (let i = 0; i < to.length; i++) if (layer[i]) to[i] = layer[i]; };
  const flock = [0, 1, 2].map(i => birds[i * 3]), ink = birds[0].c, pole = 256;

  // calm: beside a question, only the lake, the clouds and the stars move.
  function draw(out, t, calm = false) {
    out.set(air);
    stars.forEach((s, i) => { const on = sin(t * (.5 + hash(i, 1) * .7) + i * 2.4); if (on > -.55) out[s.y * WIDE + s.x] = on > .2 ? s.c : over(out[s.y * WIDE + s.x], 255, 244, 202, .5); });
    clouds.forEach((c, i) => { const go = t * (.5 + hash(i, 2) * .5), by = floor(mod(c[0].x + go + 20, WIDE + 24)) - 20 - c[0].x; c.forEach(s => fill(out, s, s.x + by)); });
    lay(out, land);
    strokes.forEach((s, i) => {
      const sun = s.name === "ffbe9f", on = sin(t * (sun ? 1.5 : .9) + hash(i, 4) * TAU);
      if (on < (sun ? -.55 : -.78)) return;
      const c = sun && on > .8 ? pack(255, 224, 184) : s.c;
      for (let k = 0, x = s.x + round(sin(t * .7 + s.y * .8 + hash(i, 6)) * (1 + (s.y - 53) / 16)); k < s.w; k++) if (x + k >= 0 && x + k < WIDE) out[s.y * WIDE + x + k] = c;
    });
    lay(out, near);
    windows.forEach((s, i) => { const dim = sin(t * .31 + i * 2.2); if (dim > .55) for (let y = s.y; y < s.y + 3; y++) for (let x = s.x; x < s.x + 2; x++) if (near[y * WIDE + x] === s.c) out[y * WIDE + x] = pack(255, 236, 168); });
    // The flag, column by column.
    const wind = calm ? 1.6 : 3.4;
    banner.forEach(s => { for (let x = s.x; x < s.x + s.w; x++) { const u = x - pole, by = u < 2 ? 0 : round(.75 * sin(u * .75 - t * wind)); for (let y = s.y; y < s.y + s.h; y++) if (y + by >= 0) out[(y + by) * WIDE + x] = s.c; } });
    flock.forEach((s, i) => {
      const go = calm ? 0 : t * 1.5, x = floor(mod(s.x + go - 60, 210) + 60), y = s.y + round(sin(t * .5 + i * 1.9) * 1.6), up = mod(t * 1.1 + i * .3, 2.8) < 1.5 && !calm ? floor(t * 5 + i) % 2 : 0;
      const at = (dx, dy) => { const X = x + dx, Y = y + dy; if (X >= 0 && X < WIDE && Y >= 0) out[Y * WIDE + X] = ink; };
      if (up) { at(0, 1); at(1, 0); at(2, 0); at(3, 0); at(4, 1); } else { at(0, 0); at(1, 0); at(2, 1); at(3, 0); at(4, 0); }
    });
  }
  return { width: WIDE, height: HIGH, draw };
}
