// The pictures of the academy's sections: a small storybook scene for every page header (views.js
// head()), drawn in the same hand as the bard and the map (tale.js), and the same scene cropped
// round for the tiles that lead there. scene(name) returns the markup; the sky behind each picture
// is a CSS gradient (academy.css, "the scenes"), so no SVG needs an id and a page can show the
// same scene twice. Everything that moves sits in a group of its own (see tale.js) and moves only
// for people who have not asked for reduced motion. The pictures are decoration: the page's own
// heading says what the page is, so every scene is hidden from screen readers.
import { landOf, landmarks } from "./tale.js";

const f = n => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- small pieces

const sky = [
  [34, 96, 1.1, 0], [52, 58, .9, 1.2], [70, 30, 1.2, 2.1], [96, 18, .8, .6], [128, 26, 1, 1.7], [150, 48, 1.3, .3],
  [168, 82, .9, 2.6], [60, 124, .8, 1.9], [144, 112, .8, .9], [112, 52, .7, 2.4], [82, 78, .7, 1.4], [176, 122, .8, .5], [24, 140, .7, 2.2]
];
const stars = (list = sky, skip = []) => list.filter((_, i) => !skip.includes(i))
  .map(([x, y, r, d]) => `<circle class="sc-twinkle" style="--d:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#fff8dc"/>`).join("");

const moon = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${f(r * 2.2)}" fill="#f7e9bd" opacity=".06"/><circle cx="${x}" cy="${y}" r="${f(r * 1.5)}" fill="#f7e9bd" opacity=".12"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#f7e9bd"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .2)}" r="${f(r * .2)}" fill="#e3cf94"/><circle cx="${f(x + r * .32)}" cy="${f(y + r * .34)}" r="${f(r * .13)}" fill="#e3cf94"/><circle cx="${f(x + r * .12)}" cy="${f(y - r * .52)}" r="${f(r * .09)}" fill="#e3cf94"/>`;

const glow = (x, y, r, color = "#ffd77a", o = .12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${f(r * .64)}" fill="${color}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${f(r * .36)}" fill="${color}" opacity="${o}"/>`;

const hills = (far = "#2e2752", near = "#211b3c") => `<path d="M0 172C26 160 54 162 82 170C112 156 150 150 200 162V240H0Z" fill="${far}"/><path d="M0 194C40 184 76 188 106 192C146 184 176 182 200 186V240H0Z" fill="${near}"/>`;
const grass = (y = 206, fill = "#26331f", edge = "#3e5236") => `<path d="M0 ${y}C50 ${y - 8} 110 ${y - 6} 200 ${y - 2}V240H0Z" fill="${fill}"/><path d="M0 ${y}C50 ${y - 8} 110 ${y - 6} 200 ${y - 2}" fill="none" stroke="${edge}" stroke-width="1.5"/>`;
const floor = (y = 206, fill = "#3a2418", edge = "#5e3a24") => `<rect y="${y}" width="200" height="${240 - y}" fill="${fill}"/><path d="M0 ${y}H200" stroke="${edge}" stroke-width="2"/>`;
const pine = (x, y, s = 1, fill = "#22301f") => `<path d="M${x} ${f(y - 40 * s)}L${f(x + 11 * s)} ${f(y - 18 * s)}H${f(x + 6 * s)}L${f(x + 15 * s)} ${y}H${f(x - 15 * s)}L${f(x - 6 * s)} ${f(y - 18 * s)}H${f(x - 11 * s)}Z" fill="${fill}"/>`;

// A flame standing on x, y; it flickers about its foot.
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sc-flame">
  <path d="M0 -17C5 -10 7.5 -5 6.5 0C5.6 4 2.8 6 0 6C-2.8 6 -5.6 4 -6.5 0C-7.5 -5 -5 -10 0 -17Z" fill="#f08a3a"/>
  <path d="M0 -10C2.8 -6 4 -3 3.4 0C2.9 2.2 1.5 3.2 0 3.2C-1.5 3.2 -2.9 2.2 -3.4 0C-4 -3 -2.8 -6 0 -10Z" fill="#ffd77a"/>
  <path d="M0 -4C1.2 -2 1.6 -.6 1.3 .6C1 1.4 .5 1.8 0 1.8C-.5 1.8 -1 1.4 -1.3 .6C-1.6 -.6 -1.2 -2 0 -4Z" fill="#fff6d8"/></g></g>`;

// A candle in a brass dish standing on x, y.
const candle = (x, y, h = 26) => `${glow(x, y - h - 10, 34, "#ffd77a", .1)}<ellipse cx="${x}" cy="${y}" rx="12" ry="3.2" fill="#7a5a26"/><path d="M${x - 12} ${y}C${x - 12} ${y - 5} ${x + 12} ${y - 5} ${x + 12} ${y}" fill="#c99a2e"/>
  <rect x="${x - 5}" y="${y - h - 1}" width="10" height="${h}" rx="1.5" fill="#efe2c4"/><path d="M${x - 5} ${y - h + 3}C${x - 3} ${y - h + 7} ${x - 1.5} ${y - h + 5} ${x - 1.5} ${y - h + 11}" fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M${x} ${y - h - 1}V${y - h - 4}" stroke="#3a2a1e" stroke-width="1"/>${flame(x, y - h - 3, .85)}`;

const noteGlyph = color => `<ellipse cx="0" cy="0" rx="4.4" ry="3.3" transform="rotate(-20)" fill="${color}"/><path d="M3.8 -1V-17C7 -15 10 -12.5 9.6 -8.5" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
// Notes that drift up and fade, one after another.
const rising = (list, color = "#f3e2a6") => list.map(([x, y, d, s = 1]) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sc-rise" style="--d:${d}s">${noteGlyph(color)}</g></g>`).join("");

const sparkle = (x, y, r, d = 0, color = "#ffe28a") => `<path class="sc-twinkle" style="--d:${d}s" d="M${x} ${f(y - r)}L${f(x + r * .26)} ${f(y - r * .26)}L${f(x + r)} ${y}L${f(x + r * .26)} ${f(y + r * .26)}L${x} ${f(y + r)}L${f(x - r * .26)} ${f(y + r * .26)}L${f(x - r)} ${y}L${f(x - r * .26)} ${f(y - r * .26)}Z" fill="${color}"/>`;

const star5 = (x, y, r, inner = .45) => "M" + Array.from({ length: 10 }, (_, i) => {
  const angle = Math.PI / 5 * i - Math.PI / 2, reach = i % 2 ? r * inner : r;
  return `${f(x + Math.cos(angle) * reach)} ${f(y + Math.sin(angle) * reach)}`;
}).join("L") + "Z";

// A classical guitar standing upright, its foot at 100, 214 and its head at the top of the frame.
const guitar = `<path d="M93 41L91.5 17Q100 12.5 108.5 17L107 41Z" fill="#5a3220"/>
  <rect x="96" y="21" width="2.6" height="15" rx="1.2" fill="#1e120c"/><rect x="101.4" y="21" width="2.6" height="15" rx="1.2" fill="#1e120c"/>
  ${[24, 30, 36].map(y => `<circle cx="89.6" cy="${y}" r="2" fill="#e2b85e"/><circle cx="110.4" cy="${y}" r="2" fill="#e2b85e"/>`).join("")}
  <rect x="94.5" y="40" width="11" height="76" fill="#5a3220"/>
  <path d="M100 113C115 113 125.5 120.5 126.5 132C127.5 142.5 120 148 121 155C122 163 137 168 137 187C137 204 120 214 100 214C80 214 63 204 63 187C63 168 78 163 79 155C80 148 72.5 142.5 73.5 132C74.5 120.5 85 113 100 113Z" fill="#d9a35a" stroke="#6b3a1e" stroke-width="2.2"/>
  <path d="M100 117C113 117 122 123.5 122.8 133C123.6 143 116.2 148.5 117.2 155.5C118.2 164 133 169 133 187C133 201 118 210 100 210C82 210 67 201 67 187C67 169 81.8 164 82.8 155.5C83.8 148.5 76.4 143 77.2 133C78 123.5 87 117 100 117Z" fill="none" stroke="#b9823f" stroke-width=".8"/>
  <path d="M70 176C76 168 84 166 88 172M112 196C120 194 128 188 130 180" fill="none" stroke="#e8bb74" stroke-width="1.2" opacity=".7"/>
  <rect x="95.5" y="40" width="9" height="95" fill="#2e1a12"/>
  ${[48.2, 55.9, 63.2, 70.1, 76.6, 82.8, 88.6, 94, 99.2, 104.1, 108.7, 113, 117.1, 121, 124.6, 128.1, 131.3].map(y => `<path d="M95.5 ${y}H104.5" stroke="#c9b48a" stroke-width=".7"/>`).join("")}
  <circle cx="100" cy="151" r="15.5" fill="none" stroke="#8a4f2a" stroke-width="3"/><circle cx="100" cy="151" r="12.4" fill="none" stroke="#3d5227" stroke-width="1.4" stroke-dasharray="1.6 1.2"/><circle cx="100" cy="151" r="10.5" fill="#24150e"/>
  <rect x="84" y="187" width="32" height="7" rx="2" fill="#5a3220"/><path d="M86 189.4H114" stroke="#efe2c4" stroke-width="1"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${f(96.6 + i * 1.36)} 40V190" stroke="#f3ead6" stroke-width="${i < 3 ? .6 : .45}" opacity=".85"/>`).join("")}`;
// The guitar again, its foot at x, y, turned by angle and scaled by s.
const guitarAt = (x, y, angle, s) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s}) translate(-100 -214)">${guitar}</g>`;

// A phase of the moon: lit from 0 (new) to 1 (full), on the right when waxing.
function phase(cx, cy, r, lit, waxing) {
  const dark = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3b3566" stroke="#7d76a8" stroke-width=".8"/>`;
  if (lit <= 0) return dark;
  if (lit >= 1) return `${glow(cx, cy, r * 2, "#f7e9bd", .1)}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7e9bd"/>`;
  const rx = f(r * Math.abs(1 - 2 * lit)), side = waxing ? 1 : 0;
  const bulge = waxing ? (lit > .5 ? 1 : 0) : (lit > .5 ? 0 : 1);
  return `${dark}<path d="M${cx} ${cy - r}A${r} ${r} 0 0 ${side} ${cx} ${cy + r}A${rx} ${r} 0 0 ${bulge} ${cx} ${cy - r}Z" fill="#f7e9bd"/>`;
}

// ---------------------------------------------------------------- the scenes
// sky: the gradient behind the picture (academy.css .scene--<sky>); emblem: the square of the
// 200 by 240 picture that the round tile shows; draw: the picture.

const scenes = {
  // The practice room: a guitar on a rug by candlelight.
  guitar: {
    sky: "candle", emblem: "40 52 120 120",
    draw: `${glow(100, 150, 96, "#ffcf8a", .07)}${floor(206)}
      <ellipse cx="100" cy="222" rx="86" ry="13" fill="#6e2a22"/><ellipse cx="100" cy="222" rx="76" ry="9.5" fill="none" stroke="#c99a2e" stroke-width="1.3" stroke-dasharray="3 2.4"/>
      <ellipse cx="100" cy="216" rx="40" ry="4" fill="#000" opacity=".3"/>${guitar}${candle(36, 214)}
      ${rising([[146, 126, 0], [160, 104, 1.4, .9], [144, 86, 2.8, .8]])}${sparkle(158, 58, 3.4, .4)}${sparkle(48, 72, 2.6, 1.6)}`
  },

  // The metronome on a table, its pendulum swinging.
  metronome: {
    sky: "candle", emblem: "38 62 124 124",
    draw: `${glow(100, 130, 92, "#ffcf8a", .07)}${floor(200, "#4a2a1a", "#7a4a2a")}
      <ellipse cx="100" cy="206" rx="46" ry="4" fill="#000" opacity=".3"/>
      <path d="M62 204L86 74Q100 66 114 74L138 204Z" fill="#7a4424"/><path d="M72 198L90 86H110L128 198Z" fill="#a5602f"/>
      <path d="M76 196L92 92" stroke="#c4804a" stroke-width="1.4" opacity=".7"/>
      <path d="M95.5 92H104.5L106 172H94Z" fill="#f1e2bf"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i % 2 ? 97.6 : 96.4} ${100 + i * 8}H${i % 2 ? 102.4 : 103.6}" stroke="#8a6a3a" stroke-width=".9"/>`).join("")}
      <g class="sc-swing"><path d="M100 186V84" stroke="#e6d9bc" stroke-width="1.9"/><path d="M93 112H107L105 125H95Z" fill="#e2b85e" stroke="#8a6a2e" stroke-width=".8"/></g>
      <path d="M64 186H136L139 204H61Z" fill="#5a3220"/><rect x="91" y="192" width="18" height="5" rx="1" fill="#c99a2e"/><circle cx="100" cy="186" r="3" fill="#e2b85e"/>
      <rect x="96" y="66" width="8" height="6" rx="2" fill="#5a3220"/>${candle(34, 204)}${sparkle(160, 70, 3, .8)}${sparkle(150, 40, 2.2, 2)}`
  },

  // The rhythm trainer: a cajón by candlelight, the count-in lighting up above it, one beat at a time.
  drum: {
    sky: "candle", emblem: "36 64 128 128",
    draw: `${glow(100, 140, 92, "#ffcf8a", .07)}${floor(206)}
      <ellipse cx="100" cy="222" rx="80" ry="12" fill="#6e2a22"/><ellipse cx="100" cy="222" rx="70" ry="8.6" fill="none" stroke="#c99a2e" stroke-width="1.2" stroke-dasharray="3 2.4"/>
      <ellipse cx="108" cy="211" rx="48" ry="4.5" fill="#000" opacity=".3"/>
      <path d="M128 112L146 103V200L128 210Z" fill="#8a4f2a"/><path d="M68 112L86 103H146L128 112Z" fill="#c4804a"/>
      <rect x="68" y="112" width="60" height="98" rx="2" fill="#d9a35a"/><rect x="72.5" y="116.5" width="51" height="89" rx="1.5" fill="none" stroke="#b07a3e" stroke-width="1.2"/>
      ${[[75, 119], [121, 119], [75, 203], [121, 203]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#5a3220"/>`).join("")}
      <path d="M80 142C92 138 104 146 116 140M78 174C90 170 106 178 118 172" fill="none" stroke="#e8bb74" stroke-width="1.1" opacity=".7"/>
      <path d="M137 116V196" stroke="#6e3a1e" stroke-width="1" opacity=".6"/>
      ${[0, 1, 2].map(i => `<path class="sc-wave" style="--d:${f(i * .45)}s" d="M${f(62 - i * 8)} ${f(124 - i * 4)}C${f(54 - i * 10)} 134 ${f(54 - i * 10)} 148 ${f(62 - i * 8)} ${f(158 + i * 4)}" fill="none" stroke="#ffd77a" stroke-width="1.8" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`).join("")}
      ${[0, 1, 2, 3].map(i => { const x = 70 + i * 20; return `<g class="sc-beat${i ? "" : " is-accent"}" style="--d:${f(i * .75)}s">${i ? `<circle cx="${x}" cy="84" r="3.4" fill="#f7e9bd"/>` : `<path d="${star5(x, 84, 7.5)}" fill="#ffd77a"/>`}</g>`; }).join("")}
      ${candle(36, 204)}${rising([[158, 134, 0], [170, 110, 1.4, .9], [154, 92, 2.8, .8]])}${sparkle(162, 56, 3.2, .6)}${sparkle(44, 66, 2.4, 1.8)}`
  },

  // The tuner: a tuning fork ringing under the moon.
  fork: {
    sky: "night", emblem: "40 60 120 120",
    draw: `${stars(sky, [5, 7])}${moon(146, 56, 10)}${hills()}${grass(208)}
      ${[0, 1, 2].map(i => `<path class="sc-wave" style="--d:${i * .45}s" d="M${74 - i * 10} ${84 - i * 4}C${66 - i * 12} ${98} ${66 - i * 12} ${116} ${74 - i * 10} ${130 + i * 4}" fill="none" stroke="#ffd77a" stroke-width="2" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>
        <path class="sc-wave" style="--d:${i * .45}s" d="M${126 + i * 10} ${84 - i * 4}C${134 + i * 12} ${98} ${134 + i * 12} ${116} ${126 + i * 10} ${130 + i * 4}" fill="none" stroke="#ffd77a" stroke-width="2" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`).join("")}
      ${glow(100, 112, 46, "#ffd77a", .06)}
      <rect x="84" y="70" width="8" height="84" rx="3.5" fill="#d9d4cc"/><rect x="108" y="70" width="8" height="84" rx="3.5" fill="#d9d4cc"/>
      <path d="M84 148C84 170 116 170 116 148H108C108 160 92 160 92 148Z" fill="#d9d4cc"/>
      <path d="M86 74V150M110 74V150" stroke="#fffaf0" stroke-width="1.4" opacity=".8"/><path d="M91 74V148M115 74V148" stroke="#9a948a" stroke-width="1.2"/>
      <rect x="97" y="164" width="6" height="36" rx="2" fill="#c9c3ba"/><circle cx="100" cy="202" r="5.5" fill="#bdb6ab"/><path d="M98 166V198" stroke="#fffaf0" stroke-width="1" opacity=".7"/>`
  },

  // The ear trainer: a songbird singing on a branch.
  bird: {
    sky: "dusk", emblem: "56 70 116 116",
    draw: `${stars(sky, [7, 8, 10, 11])}${moon(58, 62, 10)}${hills("#3a2a52", "#271d3c")}
      <path d="M-6 190C40 176 86 172 150 152C164 147 176 140 188 128" fill="none" stroke="#4a2e1e" stroke-width="7" stroke-linecap="round"/>
      <path d="M60 178C56 166 60 158 66 152M124 160C130 170 140 172 148 170" fill="none" stroke="#4a2e1e" stroke-width="3" stroke-linecap="round"/>
      ${[[66, 150, -30], [72, 160, 20], [148, 168, 60], [40, 186, -10], [176, 136, -40], [134, 172, 30]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" transform="rotate(${a} ${x} ${y})" fill="#4c7d44"/><path d="M${x - 7} ${y}H${x + 7}" transform="rotate(${a} ${x} ${y})" stroke="#2c4a28" stroke-width=".8"/>`).join("")}
      <g transform="translate(0 0)"><g class="sc-hop">
        <path d="M88 142C80 146 70 148 62 146C70 140 78 136 88 134Z" fill="#6b4428"/>
        <ellipse cx="108" cy="140" rx="23" ry="16" fill="#8a5a3a"/><ellipse cx="119" cy="143" rx="12" ry="11" fill="#e0703a"/>
        <path d="M92 134C100 128 112 130 116 138C108 146 96 148 88 142Z" fill="#6b4428"/><path d="M96 138C102 136 108 137 112 140" fill="none" stroke="#4a2e1e" stroke-width="1"/>
        <circle cx="126" cy="124" r="11.5" fill="#8a5a3a"/><path d="M123 131C127 134 132 134 135 130C134 136 128 140 122 138Z" fill="#e0703a"/>
        <circle cx="129.5" cy="121" r="2.1" fill="#1e120c"/><circle cx="130.2" cy="120.3" r=".7" fill="#fff"/>
        <path d="M136 119L149 113L137.5 123Z" fill="#e2b85e"/><path d="M137.5 124.5L148 123L136.5 127Z" fill="#c99a2e"/>
        <path d="M104 155L102 160M112 155L112 160" stroke="#4a2e1e" stroke-width="1.6" stroke-linecap="round"/>
      </g></g>
      ${rising([[152, 108, 0], [166, 90, 1.3, .85], [150, 74, 2.6, .75]], "#ffe7a8")}`
  },

  // The chord trainer: a chord box on a sheet hung by the candle.
  chord: {
    sky: "candle", emblem: "40 46 120 120",
    draw: `${glow(100, 110, 90, "#ffcf8a", .07)}${floor(208)}
      <path d="M100 38L56 60M100 38L144 60" stroke="#3a2a1e" stroke-width="1.2"/><circle cx="100" cy="38" r="2.6" fill="#c99a2e"/>
      <rect x="52" y="58" width="96" height="124" rx="2" fill="#f3e5c6"/><rect x="48" y="54" width="104" height="8" rx="4" fill="#d8bf8e"/><rect x="48" y="178" width="104" height="8" rx="4" fill="#d8bf8e"/>
      <path d="M52 62V178" stroke="#e2cfa6" stroke-width="2"/>
      <text x="100" y="76" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="14" font-weight="600" fill="#5a3220">Am</text>
      <path d="M66 89H134" stroke="#3a2a1e" stroke-width="3.2"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${f(66 + i * 13.6)} 89V164" stroke="#5a4a3a" stroke-width="${f(1.5 - i * .15)}"/>`).join("")}
      ${[1, 2, 3, 4].map(k => `<path d="M66 ${89 + k * 18.75}H134" stroke="#8a7a62" stroke-width="1"/>`).join("")}
      <path d="M62.5 79.5L69.5 86.5M69.5 79.5L62.5 86.5" stroke="#5a3220" stroke-width="1.3"/><circle cx="79.6" cy="83" r="3" fill="none" stroke="#5a3220" stroke-width="1.2"/><circle cx="134" cy="83" r="3" fill="none" stroke="#5a3220" stroke-width="1.2"/>
      <circle cx="120.4" cy="98.4" r="5.6" fill="#b4381b"/><circle cx="93.2" cy="117.1" r="5.6" fill="#b4381b"/><circle cx="106.8" cy="117.1" r="5.6" fill="#b4381b"/>
      <path d="M150 200C158 170 170 150 184 132" fill="none" stroke="#c9b48a" stroke-width="1.3"/><path d="M184 132C176 140 160 160 156 182C164 168 176 152 186 140Z" fill="#fbf6ea"/>
      ${candle(30, 210, 24)}${sparkle(170, 92, 2.8, .6)}`
  },

  // The compás trainer: the twelve beats of soleá as a ring of stars round a flamenco fan.
  fan: {
    sky: "dusk", emblem: "36 50 128 128",
    draw: `${stars(sky, [0, 4, 6, 7, 8, 9, 10])}${hills("#3a2a52", "#271d3c")}
      <circle cx="100" cy="112" r="56" fill="none" stroke="#f7e9bd" stroke-width=".8" opacity=".35"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const beat = i + 1, accent = [3, 6, 8, 10, 12].includes(beat), angle = (beat * 30 - 90) * Math.PI / 180;
        const x = f(100 + Math.cos(angle) * 56), y = f(112 + Math.sin(angle) * 56);
        return `<g class="sc-beat${accent ? " is-accent" : ""}" style="--d:${f(i * .25)}s">${accent ? `<path d="${star5(x, y, 7.5)}" fill="#ffd77a"/>` : `<circle cx="${x}" cy="${y}" r="2.6" fill="#f7e9bd"/>`}</g>`;
      }).join("")}
      <g transform="translate(100 140)">
        ${Array.from({ length: 9 }, (_, i) => { const a = (-160 + i * 17.5) * Math.PI / 180, b = (-160 + (i + 1) * 17.5) * Math.PI / 180;
          return `<path d="M0 0L${f(Math.cos(a) * 40)} ${f(Math.sin(a) * 40)}A40 40 0 0 1 ${f(Math.cos(b) * 40)} ${f(Math.sin(b) * 40)}Z" fill="${i % 2 ? "#a52f22" : "#c8443c"}"/>`; }).join("")}
        <path d="M-37.6 -13.7A40 40 0 0 1 37.6 -13.7" fill="none" stroke="#1e120c" stroke-width="3" stroke-dasharray="1 2.2" transform="scale(.97)"/>
        ${Array.from({ length: 10 }, (_, i) => { const a = (-160 + i * 17.5) * Math.PI / 180; return `<path d="M0 0L${f(Math.cos(a) * 40)} ${f(Math.sin(a) * 40)}" stroke="#6e1e16" stroke-width=".8"/>`; }).join("")}
        <path d="M-6 0L-3 18H3L6 0Z" fill="#3a2418"/><circle r="3.4" fill="#c99a2e"/>
        <circle cx="-14" cy="-18" r="4" fill="#f3c36a" opacity=".9"/><circle cx="14" cy="-24" r="3" fill="#f3c36a" opacity=".9"/>
      </g>`
  },

  // The guided session: an hourglass running by candlelight.
  hourglass: {
    sky: "candle", emblem: "36 52 128 128",
    draw: `${glow(100, 130, 92, "#ffcf8a", .07)}${floor(206)}<ellipse cx="100" cy="208" rx="44" ry="4" fill="#000" opacity=".3"/>
      <rect x="66" y="70" width="5" height="128" fill="#8a4f2a"/><rect x="129" y="70" width="5" height="128" fill="#8a4f2a"/>
      <path d="M75 72C75 108 96 120 96 134C96 148 75 160 75 196H125C125 160 104 148 104 134C104 120 125 108 125 72Z" fill="#dcefee" opacity=".22"/>
      <path d="M80 98C84 112 97 122 98.5 132H101.5C103 122 116 112 120 98Z" fill="#e2b85e"/>
      <path class="sc-sand" d="M100 132V184" stroke="#e2b85e" stroke-width="1.6" stroke-dasharray="2.4 3"/>
      <path d="M78 196C84 182 94 174 100 172C106 174 116 182 122 196Z" fill="#e2b85e"/>
      <path d="M75 72C75 108 96 120 96 134C96 148 75 160 75 196H125C125 160 104 148 104 134C104 120 125 108 125 72Z" fill="none" stroke="#f6ead0" stroke-width="1.3"/>
      <path d="M80 80C81 98 88 108 93 114" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
      <rect x="60" y="62" width="80" height="10" rx="3" fill="#6b3a1e"/><rect x="60" y="196" width="80" height="10" rx="3" fill="#6b3a1e"/>
      <path d="M62 64H138M62 198H138" stroke="#a5602f" stroke-width="1.2"/>${candle(166, 210, 24)}${sparkle(40, 80, 3, 1)}${sparkle(150, 46, 2.4, 2.2)}`
  },

  // The reading academy: a score on a music stand, its notes rising into the night.
  stand: {
    sky: "night", emblem: "40 46 120 120",
    draw: `${stars(sky, [1, 3, 9, 10])}${moon(150, 50, 9)}${hills()}${grass(208)}
      ${glow(100, 98, 64, "#ffd77a", .06)}
      <path d="M100 168L70 208M100 168L130 208M100 168V210" stroke="#3a2c24" stroke-width="3" stroke-linecap="round"/><rect x="98" y="122" width="4" height="48" fill="#4a3a30"/>
      <path d="M56 70H144L150 126H50Z" fill="#3a2a22"/><path d="M48 126H152V132H48Z" fill="#2a1e18"/>
      <path d="M63 75H137L141 122H59Z" fill="#f7efdc"/>
      ${[0, 1, 2, 3, 4].map(i => `<path d="M65 ${83 + i * 3.2}H136M64 ${103 + i * 3.2}H138" stroke="#8a7a62" stroke-width=".55"/>`).join("")}
      ${[[74, 92.6], [86, 89.4], [98, 91], [110, 87.8], [124, 89.4], [76, 109.6], [90, 112.8], [104, 108], [118, 111.2], [130, 106.4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.7" transform="rotate(-20 ${x} ${y})" fill="#2a1f2e"/><path d="M${f(x + 2.1)} ${y}V${f(y - 9)}" stroke="#2a1f2e" stroke-width=".7"/>`).join("")}
      ${rising([[118, 64, 0, .9], [86, 52, 1.4, .8], [132, 40, 2.8, .7]], "#ffe7a8")}`
  },

  // The curriculum: an open storybook, the road rising from its pages to the Grey Peak.
  book: {
    sky: "night", emblem: "30 64 140 140",
    draw: `${stars(sky, [5, 6])}${moon(148, 56, 12)}
      <g transform="translate(130 66) scale(.55)"><path d="M0 4C8 -6 18 -10 30 -6C22 -4 18 0 16 4C24 2 30 4 34 8C24 8 14 8 6 8L-2 10C-6 8 -12 8 -18 10C-12 6 -8 2 -6 0C-4 -2 -2 2 0 4Z" fill="#1a1530"/><path d="M-18 10C-24 12 -28 10 -30 14" fill="none" stroke="#1a1530" stroke-width="2"/></g>
      <path d="M92 150L126 96L140 112L152 100L190 150Z" fill="#4a4670"/><path d="M126 96L118 110L124 107L128 113L133 106L140 112Z" fill="#fff"/><path d="M152 100L147 108L152 106L156 109Z" fill="#fff"/>
      <path d="M0 160C30 146 60 150 90 156C120 146 160 144 200 152V240H0Z" fill="#2e2752"/>
      <path d="M12 150V128H18V122H22V128H28V150Z" fill="#1f1a3a"/><rect x="19" y="132" width="2.4" height="3.2" fill="#ffd77a"/>
      <path d="M0 184C40 172 70 176 100 180C140 172 170 170 200 176V240H0Z" fill="#211b3c"/>
      <path d="M93 198C96 184 112 178 112 168C112 160 104 158 110 150L114 150C110 158 120 160 120 168C120 182 106 186 107 198Z" fill="#c9a66b" opacity=".9"/>
      ${glow(100, 196, 30, "#ffd77a", .12)}
      <path d="M100 236C82 228 58 226 34 230L32 204C56 198 82 200 100 208Z" fill="#7a2a1e"/><path d="M100 236C118 228 142 226 166 230L168 204C144 198 118 200 100 208Z" fill="#7a2a1e"/>
      <path d="M100 230C82 222 60 220 38 224L36 200C58 194 82 196 100 204Z" fill="#f7efdc"/><path d="M100 230C118 222 140 220 162 224L164 200C142 194 118 196 100 204Z" fill="#efe3c8"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${46 + i * 2} ${206 + i * 5}C${62} ${203 + i * 5} ${78} ${204 + i * 5} ${92} ${209 + i * 5}" fill="none" stroke="#c9b48a" stroke-width=".8"/><path d="M${154 - i * 2} ${206 + i * 5}C${138} ${203 + i * 5} ${122} ${204 + i * 5} ${108} ${209 + i * 5}" fill="none" stroke="#c9b48a" stroke-width=".8"/>`).join("")}
      <path d="M100 204V230" stroke="#b8a27a" stroke-width="1"/>
      ${sparkle(100, 190, 4.5, 0)}${sparkle(84, 176, 2.6, 1.1)}${sparkle(118, 172, 3, 2)}${sparkle(60, 92, 2.4, 1.6)}`
  },

  // The first 28 days: the moon waxing and waning over the cottage.
  moons: {
    sky: "night", emblem: "36 40 128 128",
    draw: `${stars(sky, [2, 3, 4, 9, 10])}
      ${[[34, 108, 0, true], [50, 80, .25, true], [72, 60, .5, true], [100, 52, 1, true], [128, 60, .5, false], [150, 80, .25, false], [166, 108, 0, false]]
        .map(([x, y, lit, waxing]) => phase(x, y, lit >= 1 ? 13 : 9, lit, waxing)).join("")}
      ${hills()}
      <rect x="112" y="166" width="38" height="26" fill="#e9d2a4" stroke="#6b4428"/><path d="M106 167L131 146L156 167Z" fill="#a8452f" stroke="#6b4428"/>
      <rect x="140" y="148" width="6" height="12" fill="#8a3a2a"/><rect x="125" y="177" width="9" height="15" fill="#6b4428"/><rect x="116" y="172" width="6" height="6" fill="#ffd77a"/><rect x="139" y="172" width="6" height="6" fill="#ffd77a"/>
      ${[0, 1, 2].map(i => `<circle class="sc-smoke" style="--d:${i * 1.1}s" cx="${144 + i * 3}" cy="${142 - i * 7}" r="${3 + i}" fill="#cfc6e0" opacity=".5"/>`).join("")}
      ${pine(40, 196, 1)}${pine(62, 200, .75)}${grass(210)}<path d="M128 194C120 204 108 210 96 240H112C118 216 126 204 132 194Z" fill="#c9a66b" opacity=".75"/>`
  },

  // Months 7–12: the long road at dawn, winding to the mountains.
  road: {
    sky: "dawn", emblem: "32 70 136 136",
    draw: `${glow(100, 134, 58, "#ffe0a0", .16)}<circle cx="100" cy="134" r="22" fill="#ffd98a"/>
      <path d="M0 150L36 108L58 128L88 92L114 122L138 98L170 132L200 112V240H0Z" fill="#6a6a9a"/>
      <path d="M88 92L80 104L86 101L90 106L95 100Z M138 98L132 108L138 105L143 108Z" fill="#f4efff"/>
      <path d="M0 168C40 150 80 156 110 162C150 152 180 150 200 156V240H0Z" fill="#4f4c7e"/>
      <path d="M0 196C46 184 90 186 120 192C160 184 184 184 200 188V240H0Z" fill="#3a3a5e"/>
      <path d="M58 240C70 220 96 210 100 196C104 184 92 178 100 166L103 166C98 178 110 184 108 196C104 214 90 222 92 240Z" fill="#e8cf9a"/>
      ${[[72, 222, 3.4], [104, 200, 2.6], [98, 180, 2]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * .7)}" fill="#8f8aa8"/>`).join("")}
      <path d="M150 230V196" stroke="#6b4428" stroke-width="3"/><path d="M150 198H174L180 203L174 208H150Z" fill="#c8915a" stroke="#6b4428" stroke-width="1"/>
      ${[[48, 64], [62, 56], [136, 70]].map(([x, y], i) => `<path class="sc-glide" style="--d:${i * .7}s" d="M${x - 6} ${y}Q${x - 3} ${y - 4} ${x} ${y}Q${x + 3} ${y - 4} ${x + 6} ${y}" fill="none" stroke="#3a3458" stroke-width="1.4" stroke-linecap="round"/>`).join("")}`
  },

  // Playing without nails: a feather above the strings, close to the soundhole.
  feather: {
    sky: "wood", emblem: "36 60 128 128",
    draw: `${[18, 44, 70, 132, 158, 186].map((x, i) => `<path d="M${x} 0C${x + 6} 60 ${x - 4} 140 ${x + 3} 240" fill="none" stroke="#b97d3e" stroke-width="${i % 2 ? .8 : 1.2}" opacity=".45"/>`).join("")}
      <circle cx="100" cy="226" r="72" fill="none" stroke="#7a4424" stroke-width="5"/>
      <circle cx="100" cy="226" r="66" fill="none" stroke="#3d5227" stroke-width="3.5" stroke-dasharray="3 2"/><circle cx="100" cy="226" r="66" fill="none" stroke="#b4381b" stroke-width="1.2" stroke-dasharray="1 4"/>
      <circle cx="100" cy="226" r="61" fill="none" stroke="#7a4424" stroke-width="2.4"/><circle cx="100" cy="226" r="57" fill="#24150e"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${68 + i * 12.8} 0V240" stroke="${i < 3 ? "#d8c9a8" : "#f6f1e6"}" stroke-width="${f(2.4 - i * .3)}"/>${i < 3 ? `<path d="M${68 + i * 12.8} 0V240" stroke="#a89a7a" stroke-width="${f(2.4 - i * .3)}" stroke-dasharray=".6 1.4"/>` : ""}`).join("")}
      <g class="sc-ripple">${glow(106.4, 130, 26, "#fff3c4", .14)}</g>
      <g transform="translate(112 94) rotate(-32)"><g class="sc-float">
        <path d="M0 -52C12 -34 14 0 3 40L0 46L-3 40C-14 0 -12 -34 0 -52Z" fill="#fbf6ea"/>
        <path d="M0 -50C1.5 -14 1.5 20 0 60" fill="none" stroke="#c9b48a" stroke-width="1.4" stroke-linecap="round"/>
        ${[-36, -24, -12, 0, 12, 24].map(y => `<path d="M1 ${y}L9 ${y - 7}M-1 ${y}L-9 ${y - 7}" stroke="#e2d6bf" stroke-width=".8"/>`).join("")}
      </g></g>
      ${sparkle(150, 54, 3, .4, "#fff3c4")}${sparkle(52, 80, 2.4, 1.5, "#fff3c4")}`
  },

  // The repertoire: books and scrolls on a shelf, a score hung above them.
  scores: {
    sky: "candle", emblem: "36 64 128 128",
    draw: `${glow(100, 130, 90, "#ffcf8a", .07)}
      <g transform="rotate(-4 100 72)"><rect x="66" y="40" width="68" height="62" rx="2" fill="#6b3a1e"/><rect x="71" y="45" width="58" height="52" fill="#f7efdc"/>
        ${[0, 1, 2, 3, 4].map(i => `<path d="M75 ${54 + i * 2.6}H125M75 ${74 + i * 2.6}H125" stroke="#8a7a62" stroke-width=".5"/>`).join("")}
        ${[[82, 58.4], [92, 55.8], [102, 57.1], [112, 54.5], [80, 78.4], [94, 81], [108, 76], [120, 79]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.5" fill="#2a1f2e"/><path d="M${f(x + 1.8)} ${y}V${f(y - 7)}" stroke="#2a1f2e" stroke-width=".6"/>`).join("")}</g>
      <path d="M100 30V40" stroke="#3a2a1e" stroke-width="1.2"/><circle cx="100" cy="30" r="2.4" fill="#c99a2e"/>
      ${[[34, 120, 12, "#7a2a1e"], [47, 128, 10, "#2f4683"], [58, 116, 13, "#3d5227"], [72, 126, 11, "#6e5a3b"], [84, 112, 12, "#8a3a2a"]].map(([x, top, w, fill]) =>
        `<rect x="${x}" y="${top}" width="${w}" height="${176 - top}" rx="1.5" fill="${fill}"/><path d="M${x} ${top + 8}H${x + w}M${x} ${top + 12}H${x + w}M${x} ${170}H${x + w}" stroke="#e2b85e" stroke-width="1.2"/>`).join("")}
      <g transform="rotate(16 104 176)"><rect x="98" y="122" width="12" height="54" rx="1.5" fill="#4a4670"/><path d="M98 130H110M98 168H110" stroke="#e2b85e" stroke-width="1.2"/></g>
      ${[[128, 170], [146, 170], [137, 158]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="6" fill="#f1e2bf"/><ellipse cx="${x - 9}" cy="${y}" rx="2.4" ry="6" fill="#d8bf8e"/><path d="M${x + 2} ${y - 6}V${y + 6}" stroke="#b4381b" stroke-width="2.4"/>`).join("")}
      <rect x="22" y="176" width="156" height="8" rx="1" fill="#6b3a1e"/><path d="M22 177H178" stroke="#a5602f" stroke-width="1.2"/>
      <path d="M40 184V198L52 184M160 184V198L148 184" fill="#4a2a1a" stroke="#4a2a1a" stroke-width="3" stroke-linejoin="round"/>
      ${candle(164, 176, 22)}${sparkle(40, 70, 2.6, .9)}`
  },

  // The Estas Tonne guide: a wanderer's fire under the Milky Way, a guitar against a rock.
  campfire: {
    sky: "night", emblem: "36 92 128 128",
    draw: `<path d="M-10 200C30 150 90 90 210 20" fill="none" stroke="#efe6ff" stroke-width="54" opacity=".05"/><path d="M-10 200C30 150 90 90 210 20" fill="none" stroke="#efe6ff" stroke-width="26" opacity=".06"/>
      ${Array.from({ length: 38 }, (_, i) => { const t = (i * 0.618) % 1, x = -10 + t * 220, y = 200 - 180 * t + 30 * Math.sin(t * Math.PI) * -1 + ((i * 37) % 23 - 11);
        return `<circle${i % 4 ? "" : ` class="sc-twinkle" style="--d:${f((i * .37) % 3)}s"`} cx="${f(x)}" cy="${f(y)}" r="${i % 5 ? .6 : 1.1}" fill="#fff8dc" opacity="${i % 3 ? .7 : 1}"/>`; }).join("")}
      ${hills()}${grass(208)}
      ${glow(94, 186, 70, "#f08a3a", .1)}
      <path d="M140 208C138 194 146 186 158 186C172 186 178 196 176 208Z" fill="#4a4458"/><path d="M146 194C150 190 156 189 160 190" fill="none" stroke="#6e6880" stroke-width="1.4"/>
      ${guitarAt(150, 212, -22, .42)}
      ${[[78, 208], [86, 211], [100, 211], [108, 208], [93, 212]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#6b6470"/>`).join("")}
      <path d="M76 206L112 196M76 196L112 206" stroke="#5a3220" stroke-width="5" stroke-linecap="round"/>
      ${flame(86, 200, 1.1)}${flame(102, 200, 1)}${flame(94, 202, 1.6)}
      ${[[90, 170, 0], [98, 176, .6], [94, 166, 1.2], [102, 168, 1.8]].map(([x, y, d]) => `<circle class="sc-spark" style="--d:${d}s" cx="${x}" cy="${y}" r="1.1" fill="#ffd77a"/>`).join("")}`
  },

  // The journal: an open notebook, ink and a quill by candlelight.
  quill: {
    sky: "candle", emblem: "36 80 128 128",
    draw: `${glow(100, 140, 92, "#ffcf8a", .07)}${floor(170, "#5a3422", "#7a4a2a")}
      <path d="M100 206C80 198 50 198 26 204L34 170C56 164 82 166 100 174Z" fill="#7a2a1e"/><path d="M100 206C120 198 150 198 174 204L166 170C144 164 118 166 100 174Z" fill="#7a2a1e"/>
      <path d="M100 200C80 192 54 192 32 198L38 168C58 162 82 164 100 172Z" fill="#f7efdc"/><path d="M100 200C120 192 146 192 168 198L162 168C142 162 118 164 100 172Z" fill="#efe3c8"/>
      ${[0, 1, 2, 3, 4].map(i => `<path d="M${44 - i} ${174 + i * 5}C${60} ${170 + i * 5} ${76} ${172 + i * 5} ${92} ${177 + i * 5}" fill="none" stroke="#c9b48a" stroke-width=".7"/><path d="M${108} ${177 + i * 5}C${124} ${172 + i * 5} ${140} ${170 + i * 5} ${156 + i} ${174 + i * 5}" fill="none" stroke="#c9b48a" stroke-width=".7"/>`).join("")}
      <path d="M46 176C52 172 56 180 62 176S72 172 78 177M46 186C54 182 60 189 68 185" fill="none" stroke="#3a2a4e" stroke-width="1" stroke-linecap="round"/>
      <path d="M100 172V200" stroke="#b8a27a" stroke-width="1"/>
      <path d="M140 140H158L160 152C162 158 160 164 154 166H144C138 164 136 158 138 152Z" fill="#1e1a2a"/><rect x="141" y="134" width="16" height="7" rx="1.5" fill="#c99a2e"/>
      <path d="M150 138C154 112 164 84 182 58" fill="none" stroke="#c9b48a" stroke-width="1.4"/>
      <g class="sc-sway"><path d="M182 58C168 74 156 100 152 126C162 106 176 84 188 68C192 62 188 56 182 58Z" fill="#fbf6ea"/><path d="M180 64C172 78 162 98 156 118" fill="none" stroke="#e2d6bf" stroke-width=".8"/></g>
      ${candle(36, 160, 28)}${sparkle(112, 70, 3, .5)}${sparkle(70, 52, 2.4, 1.8)}`
  },

  // Progress: a laurel wreath round a star.
  laurel: {
    sky: "night", emblem: "36 48 128 128",
    draw: `${stars(sky, [7, 8, 9, 10])}${hills()}
      ${glow(100, 110, 60, "#ffd77a", .08)}
      ${[-1, 1].map(side => Array.from({ length: 8 }, (_, i) => {
        const a = (110 + i * 22) * Math.PI / 180, x = f(100 + side * Math.cos(a) * -54), y = f(112 + Math.sin(a) * 54);
        const tilt = f(side * (i * 22 + 30));
        return `<ellipse cx="${x}" cy="${y}" rx="10" ry="4.2" transform="rotate(${tilt} ${x} ${y})" fill="${i % 2 ? "#c99a2e" : "#e2b85e"}"/>`;
      }).join("")).join("")}
      <path d="M56 140C48 118 52 90 70 70M144 140C152 118 148 90 130 70" fill="none" stroke="#a8792a" stroke-width="2"/>
      <path d="M86 160L100 150L114 160L110 176L100 168L90 176Z" fill="#b4381b"/><path d="M90 176L84 192L94 186L100 168Z M110 176L116 192L106 186L100 168Z" fill="#8a2a1a"/>
      <g class="sc-pulse"><path d="${star5(100, 110, 26, .42)}" fill="#ffd77a" stroke="#c99a2e" stroke-width="1.5" stroke-linejoin="round"/></g>
      <path d="${star5(100, 110, 12, .42)}" fill="#fff3c4" opacity=".7"/>
      ${grass(212)}`
  },

  // Settings: a lantern hung from the frame, a key below it.
  lantern: {
    sky: "night", emblem: "40 40 120 120",
    draw: `${stars(sky, [3, 9, 10])}${hills()}${grass(208)}
      <path d="M100 0V52" stroke="#6b5a48" stroke-width="2" stroke-dasharray="4 2"/>
      ${glow(100, 100, 74, "#ffd77a", .1)}
      <g class="sc-sway-lantern">
        <circle cx="100" cy="56" r="5" fill="none" stroke="#c99a2e" stroke-width="2"/>
        <path d="M80 72C80 62 120 62 120 72Z" fill="#8a6a2e"/><rect x="78" y="70" width="44" height="6" rx="2" fill="#c99a2e"/>
        <path d="M82 76H118L116 130H84Z" fill="#ffd77a" opacity=".55"/>${flame(100, 116, 1.3)}
        <path d="M82 76H118L116 130H84Z M93 76V130 M107 76V130" fill="none" stroke="#c99a2e" stroke-width="2.4"/>
        <rect x="80" y="128" width="40" height="6" rx="2" fill="#c99a2e"/><path d="M86 134H114L108 142H92Z" fill="#8a6a2e"/>
        <path d="M100 142V150" stroke="#c99a2e" stroke-width="1.6"/>
        <g transform="translate(100 150)"><circle cy="8" r="7" fill="none" stroke="#e2b85e" stroke-width="3"/><path d="M0 15V40M0 32H7M0 38H5" stroke="#e2b85e" stroke-width="3" stroke-linecap="round"/></g>
      </g>
      ${sparkle(150, 70, 2.6, .5)}${sparkle(52, 96, 2.2, 1.4)}`
  },

  // About: the cottage at the wood's edge, where the tale begins.
  cottage: {
    sky: "night", emblem: "34 86 132 132",
    draw: `${stars()}${moon(144, 58, 12)}${hills()}
      ${pine(30, 200, 1.3)}${pine(170, 198, 1.2)}${pine(152, 204, .8, "#1c2919")}
      <rect x="62" y="150" width="76" height="52" fill="#e9d2a4" stroke="#6b4428" stroke-width="1.5"/><path d="M52 152L100 110L148 152Z" fill="#a8452f" stroke="#6b4428" stroke-width="1.5"/>
      <path d="M58 147L100 112L142 147" fill="none" stroke="#c8644a" stroke-width="1.2"/>
      <rect x="120" y="116" width="10" height="22" fill="#8a3a2a" stroke="#6b4428"/>
      ${[0, 1, 2].map(i => `<circle class="sc-smoke" style="--d:${i * 1.1}s" cx="${126 + i * 3}" cy="${108 - i * 8}" r="${3.4 + i}" fill="#cfc6e0" opacity=".5"/>`).join("")}
      <path d="M92 202V176C92 168 108 168 108 176V202Z" fill="#6b4428"/><circle cx="104" cy="188" r="1.3" fill="#e2b85e"/>
      ${glow(76, 172, 16, "#ffd77a", .16)}${glow(124, 172, 16, "#ffd77a", .16)}
      <rect x="68" y="164" width="16" height="15" fill="#ffd77a" stroke="#6b4428" stroke-width="1.2"/><path d="M76 164V179M68 171.5H84" stroke="#6b4428" stroke-width="1"/>
      <rect x="116" y="164" width="16" height="15" fill="#ffd77a" stroke="#6b4428" stroke-width="1.2"/><path d="M124 164V179M116 171.5H132" stroke="#6b4428" stroke-width="1"/>
      ${guitarAt(140, 204, 14, .2)}
      ${grass(210)}<path d="M92 204C88 214 80 226 70 240H96C96 226 100 214 108 204Z" fill="#c9a66b" opacity=".75"/>`
  },

  // Sync: a dove carrying a letter between two towers.
  doves: {
    sky: "dusk", emblem: "40 34 120 120",
    draw: `${stars(sky, [1, 2, 3, 4, 9])}${hills("#3a2a52", "#271d3c")}
      <path d="M40 96C60 58 140 58 160 96" fill="none" stroke="#f7e9bd" stroke-width="1.4" stroke-dasharray="1.5 4.5" stroke-linecap="round" opacity=".8"/>
      ${[[30, 1], [170, -1]].map(([x]) => `<rect x="${x - 11}" y="100" width="22" height="100" fill="#cbbfa8" stroke="#6b5a48"/><path d="M${x - 15} 100L${x} 74L${x + 15} 100Z" fill="#2f4683" stroke="#1c2b57"/>
        <path d="M${x - 11} 124H${x + 11}M${x - 11} 150H${x + 11}M${x - 11} 176H${x + 11}" stroke="#a89a82" stroke-width="1"/><rect x="${x - 3}" y="110" width="6" height="9" rx="3" fill="#ffd77a"/>
        <path d="M${x} 74V64L${x + 8} 67L${x} 70" fill="#c8443c"/>`).join("")}
      <g transform="translate(100 66)"><g class="sc-fly">
        <path d="M-14 2C-8 -4 4 -6 12 -2C16 0 18 4 14 6C6 10 -8 8 -14 2Z" fill="#fbf6ea"/><path d="M-14 2L-22 -2L-20 6Z" fill="#efe6d6"/>
        <circle cx="12" cy="-2" r="4.2" fill="#fbf6ea"/><path d="M16 -2L20 -.5L16 .6Z" fill="#e2b85e"/><circle cx="13" cy="-3" r=".9" fill="#1e120c"/>
        <g class="sc-wing"><path d="M-2 -2C-6 -16 2 -26 10 -28C6 -18 6 -10 4 -2Z" fill="#fffdf6" stroke="#d8cdb8" stroke-width=".6"/></g>
        <rect x="-2" y="6" width="11" height="8" rx="1" fill="#f3e5c6" stroke="#b8a27a" stroke-width=".6" transform="rotate(8)"/><path d="M-2 6L3.5 10.5L9 6" fill="none" stroke="#b8a27a" stroke-width=".6" transform="rotate(8)"/><circle cx="3.5" cy="11" r="1.4" fill="#a8322a" transform="rotate(8)"/>
      </g></g>
      ${grass(206)}`
  },

  // A page that is not there, and the menu: a signpost in the fog, a lantern on its arm.
  signpost: {
    sky: "night", emblem: "40 64 120 120",
    draw: `${stars(sky, [0, 6, 11])}${moon(56, 60, 9)}${hills()}
      ${pine(36, 190, .9, "#2a2440")}${pine(166, 192, 1, "#2a2440")}
      <rect x="97" y="90" width="7" height="118" fill="#6b4428"/><path d="M98 92V206" stroke="#8a5a2e" stroke-width="1.4"/>
      <path d="M104 104H150L160 113L150 122H104Z" fill="#c8915a" stroke="#6b4428" stroke-width="1.4"/><path d="M97 130H52L42 139L52 148H97Z" fill="#c8915a" stroke="#6b4428" stroke-width="1.4"/>
      <path d="M112 110H146M112 116H140M90 136H56M90 142H62" stroke="#8a5a2e" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M104 96H126V104" fill="none" stroke="#6b4428" stroke-width="2.2"/>
      ${glow(126, 116, 26, "#ffd77a", .14)}
      <g transform="translate(126 104)"><g class="sc-sway-lantern"><path d="M-6 4H6L5 18H-5Z" fill="#ffd77a" opacity=".85" stroke="#c99a2e" stroke-width="1.4"/><path d="M-7 2H7V5H-7ZM-6 18H6V21H-6Z" fill="#c99a2e"/>${flame(0, 15, .45)}</g></g>
      ${grass(208)}
      <g class="sc-fog"><path d="M-20 178C20 170 60 176 100 172C140 168 180 174 220 170V188C180 192 140 186 100 190C60 194 20 186 -20 192Z" fill="#e8e2f4" opacity=".14"/></g>
      <g class="sc-fog sc-fog--slow"><path d="M-20 200C30 194 70 200 110 196C150 192 190 198 220 194V214C190 218 150 210 110 214C70 218 30 210 -20 216Z" fill="#e8e2f4" opacity=".12"/></g>`
  }
};

// A module's land: its landmark from the map, large, under the land's own sky.
function land(id) {
  const number = Number(String(id).replace(/\D/g, "")) || 1;
  const { tint } = landOf(id);
  return {
    sky: "land", style: `--tint:${tint}`, emblem: "28 76 144 144",
    draw: `${stars(sky, [7, 8, 10])}${moon(150, 56, 10)}
      <path d="M0 176C30 164 60 166 88 172C120 160 160 156 200 166V240H0Z" fill="#0d0b1c" opacity=".35"/>
      <path d="M0 200C40 190 80 194 110 198C150 190 180 190 200 192V240H0Z" fill="#0d0b1c" opacity=".45"/>
      ${grass(212, "#1d2618", "#3a4a30")}
      <ellipse cx="100" cy="206" rx="74" ry="7" fill="#000" opacity=".25"/>
      <g transform="translate(100 172) scale(2.5)">${landmarks[(number - 1) % landmarks.length]}</g>`
  };
}

// The names a page can ask for (views.js).
export const sceneNames = [...Object.keys(scenes), "land"];

// The picture for a page header, or with emblem the round crop for a tile. id: the module for
// "land" (M01 to M12).
export function scene(name, { emblem = false, id = "" } = {}) {
  const art = name === "land" ? land(id) : scenes[name];
  if (!art) return "";
  const view = emblem ? art.emblem : "0 0 200 240";
  return `<span class="scene scene--${art.sky}${emblem ? " scene--emblem" : ""}"${art.style ? ` style="${art.style}"` : ""} aria-hidden="true"><svg viewBox="${view}" preserveAspectRatio="xMidYMid slice" focusable="false">${art.draw}</svg></span>`;
}
