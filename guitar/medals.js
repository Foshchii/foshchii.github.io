// The game's insignia, as inline SVG with no ids (a page can show one twice): a medal for each
// achievement and a crest for each rank. Pure functions: views.js and academy.js draw them, and the
// checks run them in Node.

export const roman = n => {
  let out = "";
  for (const [value, letters] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= value) { out += letters; n -= value; }
  return out;
};

// ---------------------------------------------------------------- engravings

// Each engraving is drawn in a 24 by 24 box in the ink colour.
const star = (x, y, r, fill) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 5 * i - Math.PI / 2, radius = i % 2 ? r * .45 : r;
    return `${(x + Math.cos(angle) * radius).toFixed(2)} ${(y + Math.sin(angle) * radius).toFixed(2)}`;
  });
  return `<path d="M${points.join("L")}Z" fill="${fill}"/>`;
};
const line = ink => `fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
const glyphs = {
  boot: ink => `<path d="M6 3H13V12.4L18.4 14.7C20 15.4 20.8 16.5 20.8 17.9V19.6H5.2V3.8C5.2 3.4 5.6 3 6 3Z" ${line(ink)}/><path d="M9 6.5H13M9 9.5H13M5.2 17H20.8" ${line(ink)}/>`,
  calendar: ink => `<rect x="3.5" y="5" width="17" height="15.5" rx="2" ${line(ink)}/><path d="M3.5 9.5H20.5M8 3V7M16 3V7" ${line(ink)}/><path d="M7 13H9M11 13H13M15 13H17M7 16.5H9M11 16.5H13" ${line(ink)}/>`,
  flag: ink => `<path d="M6 21.5V2.5" ${line(ink)}/><path d="M6 3.5H18.5L15.5 8L18.5 12.5H6" fill="${ink}" opacity=".85"/><path d="M3 21.5H11" ${line(ink)}/>`,
  crown: ink => `<path d="M4 18L3 7.5L8.5 11.5L12 4.5L15.5 11.5L21 7.5L20 18Z" fill="${ink}" opacity=".85"/><path d="M4 21H20" ${line(ink)}/><circle cx="12" cy="14.5" r="1.6" fill="#f6dc8c"/>`,
  swords: ink => `<path d="M5 4.5L17.5 17M19 4.5L6.5 17" ${line(ink)}/><path d="M15 19.5L19.5 15M4.5 15L9 19.5M17.5 17L20 19.5M6.5 17L4 19.5" ${line(ink)}/>`,
  stars3: ink => `${star(12, 7.5, 5.2, ink)}${star(5.5, 16.5, 3.8, ink)}${star(18.5, 16.5, 3.8, ink)}`,
  road: ink => `<path d="M4 21.5L10 10M20 21.5L14 10" ${line(ink)}/><path d="M12 20.5V18.5M12 15.5V14M12 12V11" ${line(ink)}/>${star(12, 5.2, 4, ink)}`,
  flame: ink => `<path d="M12 2.2C13.4 5.8 18.4 8.6 18.4 14.2A6.4 6.4 0 0 1 5.6 14.2C5.6 10.5 8 8.6 9.2 5.8C10.3 8 11 9.1 12.6 9.6C12.9 7 12.4 4.8 12 2.2Z" fill="${ink}" opacity=".85"/><path d="M12 12.5C13.4 14 14.6 15 14.6 16.8A2.6 2.6 0 0 1 9.4 16.8C9.4 15.2 10.8 14.4 12 12.5Z" fill="#f6dc8c"/>`,
  quill: ink => `<path d="M19.5 2.5C12 4 7 9.5 5.8 17.5L9 14.6C14.5 13.6 18.4 9.4 19.5 2.5Z" fill="${ink}" opacity=".85"/><path d="M4 21L12.5 10.5" ${line(ink)}/><path d="M3 21.5H11" ${line(ink)}/>`,
  hourglass: ink => `<path d="M6 2.8H18M6 21.2H18" ${line(ink)}/><path d="M7.5 3C7.5 8.5 11 10 11 12C11 14 7.5 15.5 7.5 21M16.5 3C16.5 8.5 13 10 13 12C13 14 16.5 15.5 16.5 21" ${line(ink)}/><path d="M9 20.2C9.6 17.6 11 16.6 12 16.6C13 16.6 14.4 17.6 15 20.2Z" fill="${ink}"/>`,
  laurel: ink => `<path d="M9 20.5C4.6 18 3 12.5 5.2 6.5M15 20.5C19.4 18 21 12.5 18.8 6.5" ${line(ink)}/>${[[4.3, 16.6, -50], [3.4, 12.4, -20], [4.2, 8.4, 10], [19.7, 16.6, 50], [20.6, 12.4, 20], [19.8, 8.4, -10]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2.6" transform="rotate(${a} ${x} ${y})" fill="${ink}"/>`).join("")}${star(12, 11.5, 4.2, ink)}`,
  note: ink => `<ellipse cx="8.5" cy="17.6" rx="3.2" ry="2.4" transform="rotate(-20 8.5 17.6)" fill="${ink}"/><path d="M11.4 16.8V3.5C13.6 5.6 16.6 6.2 16.6 9.6" ${line(ink)}/>${star(18.4, 16.6, 3.6, ink)}`,
  fret: ink => `<rect x="2.5" y="6" width="19" height="12" rx="1" ${line(ink)}/><path d="M8.8 6V18M15.2 6V18" ${line(ink)}/><path d="M2.5 9.4H21.5M2.5 12H21.5M2.5 14.6H21.5" fill="none" stroke="${ink}" stroke-width=".8" opacity=".7"/><circle cx="12" cy="8.8" r="1.4" fill="${ink}"/><circle cx="12" cy="15.2" r="1.4" fill="${ink}"/>`,
  allstars: ink => `${star(12, 11, 5.4, ink)}${[[4, 6], [20, 6], [3.5, 16.5], [20.5, 16.5], [12, 21]].map(([x, y]) => star(x, y, 2.4, ink)).join("")}`,
  globe: ink => `<circle cx="12" cy="12" r="9" ${line(ink)}/><ellipse cx="12" cy="12" rx="4" ry="9" ${line(ink)}/><path d="M3.4 9H20.6M3.4 15H20.6" ${line(ink)}/>`,
  metronome: ink => `<path d="M7.5 21.5L10.4 3H13.6L16.5 21.5Z" ${line(ink)}/><path d="M12 18.5L17 6.5" ${line(ink)}/><rect x="13.6" y="10" width="3.4" height="2.8" rx=".6" transform="rotate(22 15.3 11.4)" fill="${ink}"/><path d="M6.5 21.5H17.5" ${line(ink)}/>`,
  gauge: ink => `<path d="M3.5 17A8.5 8.5 0 0 1 20.5 17" ${line(ink)}/><path d="M12 17L17 9.5" ${line(ink)}/><circle cx="12" cy="17" r="1.8" fill="${ink}"/><path d="M5.6 11.4L7 12.4M12 8.5V10M18.4 11.4L17 12.4" ${line(ink)}/><path d="M17.5 3L20.5 6L17.5 9" ${line(ink)}/>`,
  fork: ink => `<path d="M9 2.8V10.5C9 12.4 10.3 13.6 12 13.6C13.7 13.6 15 12.4 15 10.5V2.8M12 13.6V21.2" ${line(ink)}/><path d="M4.5 6C3.4 7.6 3.4 9.6 4.5 11.2M19.5 6C20.6 7.6 20.6 9.6 19.5 11.2" ${line(ink)}/><circle cx="12" cy="21.2" r="1.4" fill="${ink}"/>`,
  chord: ink => `<path d="M5 3.5H19" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M5 3.5V21M8.5 3.5V21M12 3.5V21M15.5 3.5V21M19 3.5V21M5 9H19M5 14.5H19M5 20H19" fill="none" stroke="${ink}" stroke-width=".9"/><circle cx="8.5" cy="11.8" r="2" fill="${ink}"/><circle cx="12" cy="11.8" r="2" fill="${ink}"/><circle cx="15.5" cy="6.3" r="2" fill="${ink}"/>`,
  compas: ink => Array.from({ length: 12 }, (_, i) => {
    const angle = Math.PI / 6 * i - Math.PI / 2, accent = [2, 5, 7, 9, 11].includes(i);
    return `<circle cx="${(12 + Math.cos(angle) * 8.6).toFixed(2)}" cy="${(12 + Math.sin(angle) * 8.6).toFixed(2)}" r="${accent ? 2 : 1.1}" fill="${ink}"/>`;
  }).join("") + `<path d="M12 12L12 5.5" ${line(ink)}/><circle cx="12" cy="12" r="1.5" fill="${ink}"/>`,
  beamed: ink => `<ellipse cx="7" cy="18.4" rx="3.5" ry="2.6" transform="rotate(-20 7 18.4)" fill="${ink}"/><ellipse cx="17.6" cy="16.4" rx="3.5" ry="2.6" transform="rotate(-20 17.6 16.4)" fill="${ink}"/><path d="M10.2 17.8V6.2M20.8 15.8V4.2" ${line(ink)}/><path d="M9.35 4.9L21.65 2.7V6.3L9.35 8.5Z" fill="${ink}"/>`,
  bird: ink => `<path d="M3.5 14.5C6 14 7.5 12.4 8.4 10C9.6 6.8 12 5.2 14.6 5.6C16.4 5.9 17.6 7 18 8.4L21 9.2L18.2 10.4C18 15.2 14.4 18.6 9.6 18.6C7.4 18.6 5.4 17.2 3.5 14.5Z" fill="${ink}" opacity=".85"/><circle cx="15.4" cy="8.2" r=".9" fill="#f6dc8c"/><path d="M9 19L7.5 22M12 18.6L11.2 22" ${line(ink)}/>`,
  devices: ink => `<rect x="2.5" y="4.5" width="14" height="10" rx="1.2" ${line(ink)}/><path d="M1 17.5H13" ${line(ink)}/><rect x="15" y="8.5" width="6.5" height="12" rx="1.4" fill="none" stroke="${ink}" stroke-width="1.7"/><path d="M17.6 18.2H18.9" ${line(ink)}/>`,
  phone: ink => `<rect x="6.5" y="2.5" width="11" height="19" rx="2" ${line(ink)}/>${[[9, 6], [12.8, 6], [9, 9.8], [12.8, 9.8]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.6" height="2.6" rx=".6" fill="${ink}"/>`).join("")}<path d="M11 18.5H13" ${line(ink)}/>`
};

// The engraving and the number on the scroll for each achievement (rpg.js badgeList).
const insignia = {
  "first-steps": ["boot"], "week-one": ["calendar", "7"], "four-weeks": ["calendar", "28"],
  "first-boss": ["flag"], "half-way": ["flag", "6"], graduate: ["crown", "12"],
  "first-duel": ["swords"], duelist: ["swords", "25"], "three-stars": ["stars3"], "starry-road": ["road", "36"],
  "streak-3": ["flame", "3"], "streak-7": ["flame", "7"], "streak-30": ["flame", "30"], "streak-100": ["flame", "100"],
  "journal-10": ["quill", "10"], "hours-5": ["hourglass", "5h"], "hours-25": ["hourglass", "25h"], "hours-100": ["hourglass", "100h"],
  "master-1": ["laurel"], "master-10": ["laurel", "10"], "quiz-stars": ["note", "12"], "quiz-exam": ["fret", "XII"],
  "quiz-all": ["allstars", "54"], polyglot: ["globe", "3"],
  "steady-clock": ["metronome", "60′"], "speed-goal": ["gauge"], "in-tune": ["fork", "7"], "quick-hands": ["chord", "30"],
  "en-compas": ["compas", "90%"], "on-the-beat": ["beamed"], "perfect-time": ["beamed", "95%"], "rhythm-reader": ["beamed", "10"], "good-ear": ["bird"], "all-ears": ["bird", "25"], "two-devices": ["devices", "2"], "home-screen": ["phone"]
};
export const medalGlyphs = Object.keys(glyphs);
export const medalIds = Object.keys(insignia);

// The ribbon of each group of achievements.
const ribbons = { Journey: ["#a8322a", "#6f1d17"], Habit: ["#c0661c", "#7d3e0c"], Skill: ["#2f5d8a", "#1b3a5a"], Tools: ["#3f6e47", "#243f29"] };

// The coin's notched rim.
const rim = (() => {
  const points = Array.from({ length: 64 }, (_, i) => {
    const angle = Math.PI / 32 * i, radius = i % 2 ? 22.2 : 23.6;
    return `${(32 + Math.cos(angle) * radius).toFixed(2)} ${(29 + Math.sin(angle) * radius).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
})();

// A medal: badge { id, group, earned, value, target }. Earned medals are gold with the group's
// ribbon; a locked one is a plain engraving, ringed by how far along it is. Colours of a locked
// medal come from academy.css, so they follow the theme.
export function medalArt(badge) {
  const [glyph, number = ""] = insignia[badge.id] ?? ["allstars"];
  const earned = Boolean(badge.earned);
  const [ribbon, dark] = ribbons[badge.group] ?? ribbons.Journey;
  const share = earned ? 1 : badge.target ? Math.max(0, Math.min(1, badge.value / badge.target)) : 0;
  const ink = earned ? "#6b4510" : "var(--medal-ink)";
  const plaque = number ? Math.max(14, 5.2 * number.length + 6) : 0;
  return `<svg class="medal-art${earned ? " is-earned" : ""}" viewBox="0 0 64 80" aria-hidden="true" focusable="false"${earned ? ` style="--ribbon:${ribbon};--ribbon-dark:${dark}"` : ""}>
    <path class="medal-tail" d="M22.5 44L15.5 77L21.6 72L26.6 79.5L33 49Z"/><path class="medal-tail" d="M41.5 44L48.5 77L42.4 72L37.4 79.5L31 49Z"/>
    <path class="medal-tail-shade" d="M27.5 46.5L22.2 72.6L21.6 72L26.6 79.5L30.4 50.3Z"/><path class="medal-tail-shade" d="M36.5 46.5L41.8 72.6L42.4 72L37.4 79.5L33.6 50.3Z"/>
    ${earned ? "" : `<circle class="medal-track" cx="32" cy="29" r="27.4"/>${share > 0 ? `<circle class="medal-progress" cx="32" cy="29" r="27.4" pathLength="100" stroke-dasharray="${(share * 100).toFixed(1)} 100" transform="rotate(-90 32 29)"/>` : ""}`}
    <path class="medal-rim" d="${rim}"/>
    <circle class="medal-face" cx="32" cy="29" r="19.2"/>
    <circle class="medal-ring" cx="32" cy="29" r="16.9"/>
    ${earned ? `<path d="M18.5 22.5A15 15 0 0 1 29 13.8" fill="none" stroke="#fffbe8" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>` : ""}
    <g transform="translate(20 17)">${glyphs[glyph](ink)}</g>
    ${number ? `<rect class="medal-plaque" x="${(32 - plaque / 2).toFixed(1)}" y="42.4" width="${plaque.toFixed(1)}" height="10" rx="2"/><text class="medal-number" x="32" y="50.2">${number}</text>` : ""}
  </svg>`;
}

// ---------------------------------------------------------------- ranks

// The seventeen titles of rpg.js are ranks in four tiers: bronze, silver, gold and starlight, four
// ranks each (five in the last). A crest's stars count its rank within the tier.
export const rankTiers = [
  { name: "Bronze", metal: "#b8743c", light: "#f0b885", dark: "#6f3d1d", field: "#4a2418" },
  { name: "Silver", metal: "#9aa6b2", light: "#f1f5f8", dark: "#5d6874", field: "#25304d" },
  { name: "Gold", metal: "#cf9f32", light: "#fae39a", dark: "#86601a", field: "#641b17" },
  { name: "Starlight", metal: "#e2b85e", light: "#fff3cc", dark: "#94701f", field: "#1f1a4f" }
];
export const tierOf = rank => Math.min(3, Math.floor((rank - 1) / 4));

export function rankCrest(rank) {
  const tierIndex = tierOf(rank), tier = rankTiers[tierIndex];
  const step = rank - tierIndex * 4;
  const stars = Array.from({ length: step }, (_, k) => {
    const offset = k - (step - 1) / 2;
    return star(40 + offset * 8.4, 21.5 + Math.abs(offset) * 1.4, 3.3, tier.light);
  }).join("");
  const glow = tierIndex === 3
    ? `<circle cx="40" cy="46" r="39" fill="${tier.light}" opacity=".12"/>${[[8, 20], [72, 24], [6, 58], [74, 62], [40, 2]].map(([x, y]) => star(x, y, 2.2, tier.light)).join("")}`
    : "";
  return `<svg class="crest crest--${tier.name.toLowerCase()}" viewBox="0 0 80 96" aria-hidden="true" focusable="false">
    ${glow}
    <path d="M40 5L71 14.5V44C71 65 57.5 80 40 88.5C22.5 80 9 65 9 44V14.5Z" fill="${tier.dark}"/>
    <path d="M40 7.5L68.6 16.2V44C68.6 63.6 56 77.6 40 85.6C24 77.6 11.4 63.6 11.4 44V16.2Z" fill="${tier.metal}"/>
    <path d="M40 13L63.4 20.3V44C63.4 60.2 53 72 40 79C27 72 16.6 60.2 16.6 44V20.3Z" fill="${tier.field}"/>
    <path d="M40 13L63.4 20.3V44C63.4 60.2 53 72 40 79" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
    ${stars}
    <g fill="${tier.light}"><path d="M37.6 33.5L38.1 27.2H41.9L42.4 33.5Z"/><rect x="38.7" y="33" width="2.6" height="14"/><circle cx="40" cy="49.5" r="7.2"/><circle cx="40" cy="60" r="9.6"/></g>
    <circle cx="40" cy="53" r="2.9" fill="${tier.field}"/><rect x="36" y="62.6" width="8" height="2" rx=".6" fill="${tier.field}"/>
    <path d="M38.9 35V62.6M41.1 35V62.6" stroke="${tier.dark}" stroke-width=".5" opacity=".6"/>
    <path d="M10 76.5L15 74V86L10 88.5L12.5 82.2Z" fill="${tier.dark}"/><path d="M70 76.5L65 74V86L70 88.5L67.5 82.2Z" fill="${tier.dark}"/>
    <path d="M14 73H66V86H14Z" fill="#f4e7c6"/><path d="M14 73H66" stroke="${tier.metal}" stroke-width="1.2"/><path d="M14 86H66" stroke="${tier.metal}" stroke-width="1.2"/>
    <text class="crest-numeral" x="40" y="83.1">${roman(rank)}</text>
  </svg>`;
}
