// The storybook side of the hero: the tale of the Silent Dragon, the bard who stands for the
// learner, the bosses of the twelve lands, and the map of the journey. All of it is SVG and text
// worked out from the hero (rpg.js) and the learner's chosen look, so nothing new is saved but the
// look (progress.profile.look):
// - the tale: the dragon Hushwing swallowed the realm's music and left a servant on the road of
//   every land. Each servant is a module's common mistake (rpg.js bosses). Lessons wear it down,
//   the module's assessment beats it, and every servant beaten takes a scale from the dragon. When
//   all twelve are beaten, the dragon gives the songs back and joins the bard by the fire;
// - the bard's gear arrives with levels: a cloak at 2, boots at 4, a feathered hat at 6, and so on
//   to a laurel crown and a golden aura;
// - companions arrive with skills: at skill level 2 a songbird (Ear), a music stand (Reading), a
//   drum (Rhythm), chord lights (Harmony), a ribbon on the guitar (Technique) and a songbook
//   (Repertoire); at level 5 each one grows. A campfire burns brighter as the streak grows;
// - the map shows the twelve lands and the dragon's lair, with the bard standing where you are.
// Animation is CSS (academy.css, "the storybook"), and stops for prefers-reduced-motion. A CSS
// transform replaces an SVG element's own transform attribute, so everything that moves sits in a
// group of its own inside the group that places it.

let serial = 0;
const uid = () => `tale${++serial}`;
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
export const roman = n => ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"][n - 1] ?? String(n);
const listOf = items => items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0] ?? "";
const skillLevels = hero => Object.fromEntries((hero.skills ?? []).map(skill => [skill.id, skill.level]));

// ---------------------------------------------------------------- the tale

export const dragonName = "Hushwing";
export const prologue = [
  "Once, every road in the realm rang with music. Then Hushwing, the Silent Dragon, came down from the Grey Peak and swallowed every song.",
  "On the road through each of the twelve lands the dragon left a servant: a bad habit that keeps the music quiet. You are a young bard with a borrowed guitar. Free the lands one by one, and at the end of the road, face the dragon."
];

// One land for each module. prop: what its boss carries (bossArt).
export const lands = {
  M01: { name: "The Cottage at the Wood’s Edge", prop: "vine", tint: "#4f5f3a",
    line: "Your tale begins by a cottage fire, with a borrowed guitar and three open strings. A creeping vine, the Squeezing Grip, winds around your hands whenever you hold on too tight." },
  M02: { name: "The Whispering Wood", prop: "fist", tint: "#5a3f4e",
    line: "Under the trees you find your first fretted notes and your first melodies. The Clenched Thumb hides here: when a note buzzes, it makes your thumb squeeze." },
  M03: { name: "The River Bridge", prop: "string", tint: "#3f586e",
    line: "At the bridge you learn two strokes, free and rest, and make a melody sing across the water. The String Puller lives under the planks and tempts you to yank the strings for a louder note." },
  M04: { name: "The Bell Tower", prop: "bell", tint: "#6e5a3b",
    line: "Bass notes ring from the tower and a second voice joins your melody. The Booming Thumb rings its bell so loud that the tune is lost." },
  M05: { name: "The Misty Peaks", prop: "hook", tint: "#4a4a6e",
    line: "On the mountain path the notes come twice as fast: eighth notes, C major and your first arpeggios. The Snagging Ring Finger hooks your finger on the strings and drags your hand out of place." },
  M06: { name: "Windmill Hill", prop: "dot", tint: "#6e3f62",
    line: "The sails turn in dotted rhythms, and you learn keys and to read music you have never seen. The Hasty Dot whirls here, rushing the note after every dot." },
  M07: { name: "The Singing Village", prop: "scroll", tint: "#3f6e5a",
    line: "In the village everyone sings, and you learn to sing while you play. The Runaway Verse makes your guitar chase the words instead of keeping the beat." },
  M08: { name: "The Castle of Strings", prop: "horn", tint: "#6e4a3f",
    line: "At the castle you play Spanish colour and your first classical pieces. The Eager Chorus hurries you toward the part of the tune everyone knows." },
  M09: { name: "The Rumba Camp", prop: "palm", tint: "#6a3a36",
    line: "Around the camp fire the travellers play rumba and listen for compás. The Stalling Slap makes you stop to strike the guitar, and the groove falls apart." },
  M10: { name: "The Sun Groves", prop: "bolt", tint: "#3f4a6e",
    line: "In the southern groves you meet E Phrygian, light rasgueado and picado. The Snapping Strum tells you to snap whenever a stroke comes out soft." },
  M11: { name: "The Palace of Arches", prop: "crown", tint: "#6e3b3b",
    line: "Under the palace arches the tangos play beside a classical accompaniment. The Pattern Tyrant makes the tangos accents follow whatever your fingers happen to be doing." },
  M12: { name: "The Last Stage", prop: "flurry", tint: "#4a4658",
    line: "On the last stage you play with feeling and improvise for the first time. The Endless Flurry keeps you playing without a breath. Beyond the stage rises the Grey Peak, where the dragon waits." }
};
export const lair = { name: "The Grey Peak", text: "Hushwing’s lair, at the end of the road." };
export const landOf = id => lands[id] ?? { name: "An unknown land", prop: "flurry", tint: "#4a4658", line: "" };

// What each boss says in a duel (tool-duel.js): a taunt to begin, two gloats when it strikes, a
// line when it flies into a rage, and its last words when it flees or wins. Each boss talks like
// the mistake it stands for. Short lines: on a phone they sit in one line under the picture.
export const voices = {
  M01: { taunt: "Hold on tight, little bard. Tighter!", gloat: ["Squeeze! Squeeze until it hurts!", "Feel my vines round your fingers?"],
    rage: "My vines will crush your hands!", flee: "Loose hands… I can’t hold them!", win: "Your hands are mine. Squeeze!" },
  M02: { taunt: "A buzz? Then clench that thumb!", gloat: ["Clench it! Harder!", "Buzz, squeeze, buzz, squeeze!"],
    rage: "My fist closes round your thumb!", flee: "A soft thumb… my grip is gone!", win: "Every buzz makes me stronger!" },
  M03: { taunt: "Louder! Yank that string!", gloat: ["Pull! Who needs a sweet tone?", "Twang! Lovely and loud!"],
    rage: "I’ll yank every string at once!", flee: "A free stroke… nothing to pull!", win: "Snap! Louder is better, bard!" },
  M04: { taunt: "BONG! Can you hear your tune now?", gloat: ["BONG! Where did the melody go?", "Louder bass! BONG! BONG!"],
    rage: "My bell will drown out every note!", flee: "The melody sings over my bell…", win: "BONG! Nobody heard your tune." },
  M05: { taunt: "Let me hook that ring finger…", gloat: ["Snagged! Your hand slides away!", "Caught on the string again!"],
    rage: "My hook will drag your hand away!", flee: "Your hand stays put… no snag!", win: "Hooked! Back to the start, bard." },
  M06: { taunt: "Hurry! Rush the note after the dot!", gloat: ["Faster! Who counts dotted notes?", "Whirr! No time to count!"],
    rage: "Spin faster! Faster! FASTER!", flee: "You counted… I can’t rush you!", win: "Too slow! Rush, rush, rush!" },
  M07: { taunt: "Chase my words! Forget the beat!", gloat: ["The words ran off, and so did you!", "Catch me if you can!"],
    rage: "My verses run faster than your strum!", flee: "You kept the beat… the words wait.", win: "You chased me right off the beat!" },
  M08: { taunt: "Skip ahead! Everyone knows the chorus!", gloat: ["Hurry to the good part!", "Ta-raa! Who needs the verse?"],
    rage: "The chorus, NOW! TA-RAA!", flee: "Every bar in its time… I’m done.", win: "Chorus, chorus, chorus! Ha!" },
  M09: { taunt: "Stop! Slap the guitar! Now!", gloat: ["Stall! The groove can wait!", "Slap! Did the groove fall over?"],
    rage: "Slap! Slap! The groove falls apart!", flee: "The groove rolls on without me…", win: "Stopped dead! Where’s your groove?" },
  M10: { taunt: "Too soft? Snap it! SNAP!", gloat: ["Snap! That’s more like it!", "Crack! Who wants a soft stroke?"],
    rage: "Crackle and SNAP, every stroke!", flee: "Light strokes… nothing to snap…", win: "SNAP! Loud beats lovely, bard!" },
  M11: { taunt: "Your fingers rule the accents now!", gloat: ["Obey the pattern, not the beat!", "The fingers decide! Ha!"],
    rage: "Kneel! My pattern is the law!", flee: "The accents fall where they belong…", win: "Long live the pattern!" },
  M12: { taunt: "Don’t stop! Never take a breath!", gloat: ["More notes! No rests! More!", "Breathe? Whatever for?"],
    rage: "An endless storm of notes!", flee: "A breath… and the storm is still.", win: "On and on and on and on…" },
  dragon: { taunt: "A spar, little bard? Hrrm, gladly!", gloat: ["Hrrm! Missed that one, friend!", "Ha! A puff of smoke for you!"],
    rage: "Now I’m warm! Fire and song!", flee: "Well played! I bow to the bard.", win: "Hrrm-hrrm! Another spar soon?" }
};
export const voiceOf = id => voices[id] ?? voices.dragon;

// A boss's health: three for each of its module's core lessons (watched, practised, mastered) and
// three for the finishing blow, which is the module's assessment.
export function bossHealth(chapter) {
  const max = chapter.lessons.length * 3 + 3;
  const hits = chapter.lessons.reduce((sum, lesson) => sum + ["watched", "practised", "mastered"].filter(flag => lesson[flag]).length, 0);
  const left = chapter.boss.defeated ? 0 : max - hits;
  return { max, left, hits: max - left };
}

// The dragon grows weaker with every boss beaten, and wakes as the road nears the Grey Peak.
export function dragonOf(list) {
  const beaten = list.filter(chapter => chapter.boss.defeated).length;
  const scales = list.length - beaten;
  const state = !scales ? "friend" : beaten >= 9 ? "awake" : beaten >= 5 ? "stirring" : "asleep";
  const line = {
    asleep: `${dragonName} sleeps on the Grey Peak, dreaming on the stolen songs. Every servant you beat takes a scale from the dragon.`,
    stirring: `${dragonName} stirs in its sleep. With every servant you beat, a stolen song flies home and a scale falls.`,
    awake: `${dragonName} is awake and watching the road. Only a few servants still stand between you.`,
    friend: `You played for ${dragonName}, and the dragon gave back every song. Now it follows you from fire to fire.`
  }[state];
  return { name: dragonName, beaten, scales, total: list.length, state, line };
}

// ---------------------------------------------------------------- looks

export const looks = {
  skin: [["Light", "#f6d7bd"], ["Fair", "#e8b994"], ["Medium", "#c98e63"], ["Brown", "#9a6440"], ["Deep", "#6a432b"]],
  hair: [["Black", "#2a1d16"], ["Brown", "#5d3a1f"], ["Auburn", "#97431d"], ["Blond", "#d9ab4f"], ["Silver", "#cfcac3"]],
  style: [["Short"], ["Long"], ["Curly"]],
  cloak: [["Forest", "#2f6b45", "#1d472c"], ["Wine", "#8b2c3c", "#5c1b27"], ["Midnight", "#2f4683", "#1c2b57"], ["Plum", "#6e3b7d", "#482456"]]
};
export const lookFields = [["skin", "Skin"], ["hair", "Hair colour"], ["style", "Hair"], ["cloak", "Cloak"]];
const lookKeys = { s: "skin", h: "hair", y: "style", c: "cloak" };

// A look is saved as a short string, "s1h2y0c3": one digit each for skin, hair, style and cloak.
export function parseLook(text) {
  const look = { skin: 1, hair: 1, style: 0, cloak: 0 };
  for (const [, key, digit] of String(text ?? "").matchAll(/([shyc])(\d)/g)) {
    const field = lookKeys[key];
    if (Number(digit) < looks[field].length) look[field] = Number(digit);
  }
  return look;
}
export const lookString = look => `s${look.skin}h${look.hair}y${look.style}c${look.cloak}`;

// ---------------------------------------------------------------- gear and companions

export const gear = [
  { level: 1, id: "tunic", name: "A traveller’s tunic", text: "Where every bard begins." },
  { level: 2, id: "cloak", name: "A travelling cloak", text: "For the road ahead, in the colour you chose." },
  { level: 4, id: "boots", name: "Leather boots and a belt pouch", text: "Good for long walks between lessons." },
  { level: 6, id: "hat", name: "A hat with a feather", text: "Every bard needs one." },
  { level: 8, id: "inlay", name: "A rosewood guitar with an inlaid rosette", text: "A better instrument for better playing." },
  { level: 11, id: "trim", name: "Gold trim on the cloak", text: "People start to notice you." },
  { level: 14, id: "doublet", name: "An embroidered doublet", text: "Fit for playing at court." },
  { level: 17, id: "silver", name: "Silver strings", text: "They shine when you play." },
  { level: 20, id: "plume", name: "A troubadour’s plume and brooch", text: "The mark of a troubadour." },
  { level: 26, id: "stars", name: "A starlit cloak", text: "Stitched with the night sky." },
  { level: 34, id: "golden", name: "A gold-bound guitar with glowing strings", text: "A legendary instrument." },
  { level: 47, id: "laurel", name: "A laurel crown", text: "For a maestro of the six strings." },
  { level: 55, id: "aura", name: "A golden aura", text: "The music glows around you." }
];
const has = (level, id) => level >= gear.find(item => item.id === id).level;
export const gearFor = level => gear.filter(item => item.level <= level);
export const nextGear = level => gear.find(item => item.level > level) ?? null;
export const gearBetween = (from, to) => gear.filter(item => item.level > from && item.level <= to);

export const companionFirst = 2, companionSecond = 5;
export const companions = {
  technique: ["A ribbon flies from your guitar", "now a golden one"],
  reading: ["A music stand stands beside you", "lit by a candle"],
  rhythm: ["A drum keeps the beat at your feet", "and it glows on every beat"],
  ear: ["A songbird perches on your shoulder", "and now it sings along"],
  harmony: ["Chord lights float around you", "three of them"],
  repertoire: ["A songbook lies at your feet", "now a pile of three"]
};
export function companionOf(skill) {
  const words = companions[skill.id];
  if (!words) return "";
  if (skill.level >= companionSecond) return `${words[0]}, ${words[1]}.`;
  if (skill.level >= companionFirst) return `${words[0]}.`;
  return `At level ${companionFirst}: ${words[0].charAt(0).toLowerCase() + words[0].slice(1)}.`;
}

const fireOf = streak => streak >= 7 ? 3 : streak >= 3 ? 2 : streak >= 1 ? 1 : 0;
const fireWords = ["The campfire is cold: practise today to light it", "A small campfire burns", "A good campfire burns", "A great campfire blazes"];

// Words for the picture, for screen readers.
export function describeBard(hero) {
  const level = hero.level;
  const worn = gearFor(level).filter(item => item.id !== "tunic").map(item => item.name.replace(/^An? /, "").toLowerCase());
  const skills = skillLevels(hero);
  const friends = Object.entries(companions).filter(([id]) => (skills[id] ?? 1) >= companionFirst)
    .map(([id, [first, second]]) => (skills[id] >= companionSecond ? `${first}, ${second}` : first) + ".");
  const dragon = hero.chapters && dragonOf(hero.chapters.list).state === "friend" ? [`${dragonName} the dragon rests beside you.`] : [];
  return [`Your bard, level ${level}, ${hero.title}${worn.length ? `, with ${listOf(worn)}` : ", in a traveller’s tunic"}.`,
    `${fireWords[fireOf(hero.streak ?? 0)]}${hero.streak ? ` for a ${hero.streak}-day streak` : ""}.`, ...friends, ...dragon].join(" ");
}

// ---------------------------------------------------------------- small pieces

const glyph = color => `<ellipse cx="0" cy="0" rx="3.2" ry="2.4" transform="rotate(-20)" fill="${color}"/><rect x="2.3" y="-11" width="1.2" height="11" fill="${color}"/><path d="M3.5 -11C7 -9 8.2 -6 6.6 -3.4C7 -6.4 5.6 -8 3.5 -8.4Z" fill="${color}"/>`;
const note = (x, y, delay, color = "#f3e2a6") => `<g transform="translate(${x} ${y})"><g class="tale-note" style="--d:${delay}s">${glyph(color)}</g></g>`;
const star4 = (x, y, r, fill, cls = "", delay = 0) => `<path${cls ? ` class="${cls}" style="--d:${delay}s"` : ""} d="M${x} ${y - r}L${x + r * .27} ${y - r * .27}L${x + r} ${y}L${x + r * .27} ${y + r * .27}L${x} ${y + r}L${x - r * .27} ${y + r * .27}L${x - r} ${y}L${x - r * .27} ${y - r * .27}Z" fill="${fill}"/>`;
// A five-pointed star's outline, centred on x, y.
const star5 = (x, y, r) => "M" + Array.from({ length: 10 }, (_, i) => {
  const angle = Math.PI / 5 * i - Math.PI / 2, reach = i % 2 ? r * .45 : r;
  return `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`;
}).join("L") + "Z";
const starOn = ["#f0b542", "#9a6a12"], starOff = ["#000", "#9a7a4a"];

// A boss's duel stars: one for each heart left in your best win against it (tool-duel.js keeps
// the best as the record duel.<module>).
export const duelStarCount = 3;
export function starsArt(count, { label = "" } = {}) {
  return `<svg class="stars-art" viewBox="0 0 70 22"${label ? ` role="img" aria-label="${esc(label)}"` : ` aria-hidden="true"`} focusable="false">${Array.from({ length: duelStarCount }, (_, i) =>
    `<path class="star ${i < count ? "is-on" : "is-off"}" style="--i:${i}" d="${star5(12 + i * 23, 11.5, 10)}" fill="${i < count ? starOn[0] : starOff[0]}" fill-opacity="${i < count ? 1 : .08}" stroke="${i < count ? starOn[1] : starOff[1]}" stroke-width="1.3" stroke-linejoin="round"/>`).join("")}</svg>`;
}
export const starsLabel = count => count ? `Best duel: ${count} of ${duelStarCount} stars` : "No duel won yet";

// ---------------------------------------------------------------- the dragon

// Hushwing, lying on the ground and facing left, in a 250 by 150 box.
function dragonShape(state) {
  const friend = state === "friend", awake = state === "awake" || friend;
  const [skin, dark, belly, wing] = friend ? ["#3f8f6b", "#28624a", "#f0d58a", "#2f7458"] : ["#4b3d6e", "#2e2549", "#8f7fb0", "#3a2f5c"];
  const spikes = [[92, 90], [108, 80], [126, 73], [144, 70], [162, 71], [180, 76], [196, 86]];
  let svg = `<ellipse cx="128" cy="141" rx="112" ry="7" fill="#000" opacity=".25"/>`;
  // The wing: folded while it sleeps, raised when it is awake.
  svg += awake
    ? `<path d="M118 82C108 42 128 12 160 2C156 22 170 30 188 28C180 40 190 50 204 50C190 62 176 72 160 80Z" fill="${wing}"/><path d="M122 80C130 50 145 22 160 4M140 79C152 56 170 36 188 28M156 80C172 66 188 56 204 50" fill="none" stroke="${dark}" stroke-width="2"/>`
    : `<path d="M108 86C118 58 150 50 180 58C168 66 162 76 162 88C150 82 140 84 132 92C126 86 118 86 108 86Z" fill="${wing}"/><path d="M114 85C128 66 150 60 178 59M132 90C140 76 152 68 170 64" fill="none" stroke="${dark}" stroke-width="1.6"/>`;
  // The tail, curling round to the front.
  svg += `<path d="M196 126C230 124 238 102 226 96C216 91 208 100 215 106C205 104 204 92 214 88C238 82 248 120 202 138Z" fill="${skin}"/><path d="M209 102L221 104L214 112Z" fill="${dark}"/>`;
  // Body, belly and the spikes along the back.
  svg += `<path d="M70 120C70 80 120 62 165 72C205 80 220 110 205 136L80 139C72 135 68 128 70 120Z" fill="${skin}"/>`;
  svg += `<path d="M86 134C104 114 150 108 194 130L190 138L84 139Z" fill="${belly}"/><path d="M104 125L106 138M122 118L123 138M140 115L140 138M158 116L157 138M176 121L174 138" stroke="${dark}" stroke-width="1.2" opacity=".55"/>`;
  svg += spikes.map(([x, y], i) => `<path d="M${x - 6} ${y + 4}L${x + (i < 4 ? -2 : 2)} ${y - 9}L${x + 6} ${y + 3}Z" fill="${dark}"/>`).join("");
  // A back leg, and a front leg with claws.
  svg += `<path d="M168 112C186 108 196 120 192 138H170C174 130 172 122 168 112Z" fill="${dark}"/><path d="M92 122C88 130 90 137 96 140H114C108 134 106 128 108 122Z" fill="${dark}"/><path d="M96 140l-3 3M103 140l-2 3.4M110 140l-1 3.4" stroke="#e8e0cc" stroke-width="1.4" stroke-linecap="round"/>`;
  // Neck and head: down on the ground asleep, raised when awake.
  const neck = awake ? `M86 106C68 98 56 86 52 74L70 66C72 78 82 90 96 98Z` : `M86 104C66 100 54 110 46 120L60 136C66 128 76 122 90 124Z`;
  svg += `<path d="${neck}" fill="${skin}"/><g${awake ? ` transform="translate(14 -54) rotate(-8 40 126)"` : ""}>`;
  svg += `<path d="M48 114C54 104 62 98 74 98C66 103 60 110 56 119Z" fill="#d9cdb0"/><path d="M40 113C44 102 50 96 60 94C54 100 50 106 48 116Z" fill="#c8bb9b"/>`;
  svg += `<path d="M12 128C12 116 30 110 46 114C56 117 62 124 60 132C58 138 46 140 34 139L16 137C8 136 8 130 12 128Z" fill="${skin}"/><path d="M14 132C24 135 40 136 56 133" fill="none" stroke="${dark}" stroke-width="1.4"/><circle cx="17" cy="127" r="1.6" fill="${dark}"/>`;
  if (state === "asleep") svg += `<path d="M34 123Q40 127 46 123" fill="none" stroke="${dark}" stroke-width="2" stroke-linecap="round"/>`;
  if (state === "stirring") svg += `<ellipse cx="40" cy="123" rx="5" ry="3" fill="#ffd34d"/><path d="M34.5 121.5Q40 118 45.5 121.5L45.5 123H34.5Z" fill="${skin}"/><path d="M34 122H46" stroke="${dark}" stroke-width="1.6"/><rect x="39.2" y="122" width="1.6" height="3" fill="#2a1a10"/>`;
  if (state === "awake") svg += `<circle class="dragon-glow" cx="40" cy="122" r="8" fill="#ffd34d" opacity=".25"/><ellipse cx="40" cy="122" rx="5" ry="4.4" fill="#ffd34d"/><rect x="39.1" y="118" width="1.8" height="8" rx=".9" fill="#2a1a10"/><path d="M33 116L47 119" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (friend) svg += `<path d="M34 124Q40 118 46 124" fill="none" stroke="${dark}" stroke-width="2" stroke-linecap="round"/><path d="M20 133Q28 137 36 133" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="round"/><circle cx="48" cy="130" r="3.4" fill="#e9897a" opacity=".5"/>`;
  svg += `</g>`;
  // What the dragon is doing: snoring, smoking, or humming the songs it gave back.
  if (state === "asleep" || state === "stirring") svg += [0, 1, 2].map(i =>
    `<text class="dragon-z" style="--d:${i * .9}s" x="${38 + i * 13}" y="${100 - i * 15}" font-size="${11 + i * 4}">z</text>`).join("");
  if (state === "awake") svg += [0, 1, 2].map(i => `<circle class="dragon-smoke" style="--d:${i * .8}s" cx="26" cy="70" r="${3 + i}" fill="#a69cb8" opacity=".6"/>`).join("");
  if (friend) svg += note(26, 64, 0, "#f6dd8a") + note(10, 84, 1.4, "#f6dd8a");
  return svg;
}

export function dragonArt(state, label = "") {
  return `<svg class="dragon is-${state}" viewBox="0 0 250 150"${label ? ` role="img" aria-label="${esc(label)}"` : ` aria-hidden="true"`} focusable="false"><g class="dragon-body">${dragonShape(state)}</g></svg>`;
}

// ---------------------------------------------------------------- the bosses

const props = {
  vine: `<path d="M-30 30C-20 18 -32 6 -18 -4C-8 -10 8 -6 16 4C22 12 32 16 28 30" fill="none" stroke="#7fae58" stroke-width="3" stroke-linecap="round"/>${[[-26, 16, 30], [-12, -6, -20], [12, 0, 40], [27, 20, -30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" transform="rotate(${r} ${x} ${y})" fill="#9cc46e"/>`).join("")}`,
  fist: `<circle cx="42" cy="-12" r="8" fill="#d9a27a"/><rect x="37" y="-25" width="6" height="11" rx="3" fill="#e6b48c"/><path d="M36 -10h12M36 -6h12" stroke="#a8724a" stroke-width="1.2"/>`,
  string: `<path d="M38 -8L66 -38" stroke="#efe6d2" stroke-width="1.4"/><path d="M38 -8L66 22" stroke="#efe6d2" stroke-width="1.4" opacity=".6"/><circle cx="40" cy="-8" r="4.5" fill="#d9a27a"/>`,
  bell: `<path d="M32 0C32 -16 50 -16 50 0L53 5H29Z" fill="#d6a83a" stroke="#8a6a1e"/><circle cx="41" cy="7" r="2.6" fill="#8a6a1e"/><path d="M56 -12C60 -8 60 -2 56 2M60 -16C66 -10 66 -2 60 4" fill="none" stroke="#f3e2a6" stroke-width="1.6" stroke-linecap="round"/>`,
  hook: `<path d="M40 -6V-22C40 -30 52 -30 52 -22V-18" fill="none" stroke="#c9cbd6" stroke-width="3" stroke-linecap="round"/><path d="M52 -18L48 -22" stroke="#c9cbd6" stroke-width="3" stroke-linecap="round"/>`,
  dot: `<circle cx="46" cy="-14" r="7" fill="#1d1a22" stroke="#f3e2a6" stroke-width="1.2"/><path d="M24 -20H34M22 -13H34M26 -6H35" stroke="#f3e2a6" stroke-width="1.8" stroke-linecap="round"/>`,
  scroll: `<rect x="34" y="-30" width="20" height="30" fill="#efe2bf"/><rect x="31" y="-33" width="26" height="5" rx="2.5" fill="#c9b68a"/><rect x="31" y="-2" width="26" height="5" rx="2.5" fill="#c9b68a"/><path d="M38 -22H50M38 -16H50M38 -10H47" stroke="#8b7b62" stroke-width="1.2"/>`,
  horn: `<path d="M36 -6L54 -18L56 -2Z" fill="#d6a83a" stroke="#8a6a1e"/><ellipse cx="55" cy="-10" rx="3.4" ry="8.5" fill="#e8c25a" stroke="#8a6a1e"/><path d="M62 -22L68 -26M64 -10H71M62 2L68 6" stroke="#f3e2a6" stroke-width="1.6" stroke-linecap="round"/>`,
  palm: `<rect x="34" y="-22" width="16" height="18" rx="5" fill="#d9a27a"/>${[35, 39, 43, 47].map(x => `<rect x="${x}" y="-33" width="3.4" height="13" rx="1.7" fill="#e6b48c"/>`).join("")}<rect x="28" y="-18" width="8" height="3.6" rx="1.8" fill="#e6b48c" transform="rotate(-30 32 -16)"/>`,
  bolt: `<path d="M44 -36L32 -12H42L34 8L56 -18H45L52 -36Z" fill="#ffd34d" stroke="#b8860b" stroke-width=".8"/>`,
  crown: `<path d="M-13 -21L-14 -34L-6 -27L0 -37L6 -27L14 -34L13 -21Z" fill="#e0b850" stroke="#8a6a1e"/><circle cx="0" cy="-27" r="1.8" fill="#c8443c"/>`,
  flurry: `<path d="M28 -24C40 -30 48 -18 40 -12C34 -8 30 -15 35 -17M-30 -20C-42 -26 -50 -14 -42 -8C-36 -4 -32 -11 -37 -13M30 18C42 14 48 26 40 30C34 32 32 26 36 24" fill="none" stroke="#c9d4e6" stroke-width="2.2" stroke-linecap="round"/>`
};

function bossShape(land) {
  const body = land.tint;
  let svg = `<ellipse cx="0" cy="36" rx="26" ry="4" fill="#000" opacity=".25"/>`;
  svg += `<path d="M-22 6C-32 4 -36 -2 -38 -8M22 6C32 4 36 -2 38 -8" fill="none" stroke="${body}" stroke-width="6" stroke-linecap="round"/>`;
  svg += `<path d="M-24 34C-28 8 -20 -20 0 -22C20 -20 28 8 24 34C16 28 9 36 0 30C-9 36 -16 28 -24 34Z" fill="${body}"/>`;
  svg += `<path d="M-6 -21C-12 -14 -14 -4 -12 8" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="4" stroke-linecap="round"/>`;
  if (land.prop !== "crown") svg += `<path d="M-13 -17L-21 -33L-5 -21ZM13 -17L21 -33L5 -21Z" fill="#2a2030"/>`;
  svg += `<g class="boss-eyes"><ellipse cx="-8" cy="-4" rx="4.6" ry="5" fill="#ffd34d"/><ellipse cx="8" cy="-4" rx="4.6" ry="5" fill="#ffd34d"/><rect x="-8.8" y="-8" width="1.8" height="8" rx=".9" fill="#2a1a10"/><rect x="7.2" y="-8" width="1.8" height="8" rx=".9" fill="#2a1a10"/></g>`;
  svg += `<path d="M-15 -12L-3 -8M15 -12L3 -8" stroke="#1d1620" stroke-width="2.4" stroke-linecap="round"/>`;
  svg += `<path d="M-10 9Q0 19 10 9Z" fill="#2a1a10"/><path d="M-6.5 9.6L-4.5 12.6L-2.5 10.2ZM2.5 10.2L4.5 12.6L6.5 9.6Z" fill="#f3ead6"/>`;
  return svg + props[land.prop];
}

// A boss in its own picture. A beaten boss is grey and faded.
export function bossArt(chapter, { label = "" } = {}) {
  return `<svg class="boss-art${chapter.boss.defeated ? " is-beaten" : ""}" viewBox="-60 -48 130 92"${label ? ` role="img" aria-label="${esc(label)}"` : ` aria-hidden="true"`} focusable="false"><g class="boss-body">${bossShape(landOf(chapter.id))}</g></svg>`;
}

// ---------------------------------------------------------------- the bard

const stars = [[18, 22, 1.1, 0], [44, 50, .8, 1.3], [70, 16, 1.3, 2.1], [96, 40, .7, .6], [128, 14, 1, 1.8], [150, 52, .8, 2.6],
  [182, 24, 1.2, .9], [206, 46, .7, 1.5], [230, 12, 1, 2.9], [300, 26, 1.1, .4], [292, 66, .8, 2.2], [12, 84, .8, 1.1], [116, 76, .6, 3.1], [250, 82, .7, .2]];

function figure(hero, look, id) {
  const level = hero.level;
  const skin = looks.skin[look.skin][1], hair = looks.hair[look.hair][1];
  const [, cloak, cloakDark] = looks.cloak[look.cloak];
  const skills = skillLevels(hero);
  const sleeve = has(level, "doublet") ? "#8a5a2e" : "#d3bb92";
  const gold = "#e0b850";
  let svg = `<ellipse cx="0" cy="208" rx="36" ry="5" fill="#000" opacity=".28"/>`;
  if (has(level, "aura")) svg += `<circle class="bard-aura" cx="0" cy="136" r="84" fill="url(#${id}-aura)"/>`;

  // The cloak, behind everything.
  if (has(level, "cloak")) {
    svg += `<path d="M-21 114C-35 145 -40 185 -33 207L33 207C40 185 35 145 21 114C10 110 -10 110 -21 114Z" fill="${cloak}"/><path d="M-26 150C-29 170 -30 188 -28 205M26 150C29 170 30 188 28 205" fill="none" stroke="${cloakDark}" stroke-width="1.6" opacity=".7"/>`;
    if (has(level, "trim")) svg += `<path d="M-21 114C-35 145 -40 185 -33 207M21 114C35 145 40 185 33 207M-33 207L33 207" fill="none" stroke="${gold}" stroke-width="1.8"/>`;
    if (has(level, "stars")) svg += [[-31, 168], [-27, 192], [-33, 148], [30, 163], [27, 190], [33, 143]].map(([x, y]) => star4(x, y, 3, "#f6dd8a")).join("");
  }
  // Long hair falls behind the shoulders.
  if (look.style === 1) svg += `<path d="M-26 78C-31 104 -27 121 -16 123L16 123C27 121 31 104 26 78Z" fill="${hair}"/>`;

  // Legs and feet.
  svg += `<rect x="-12" y="172" width="9" height="34" rx="3" fill="#3e3550"/><rect x="3" y="172" width="9" height="34" rx="3" fill="#3e3550"/>`;
  svg += has(level, "boots")
    ? `<path d="M-13.5 190H-2.5V207H-17C-17 203 -15 201 -13.5 200Z" fill="#5a3a22"/><path d="M2.5 190H13.5V200C15 201 17 203 17 207H2.5Z" fill="#5a3a22"/><path d="M-14 190H-2M2 190H14" stroke="#7a5233" stroke-width="2.2"/>`
    : `<ellipse cx="-8" cy="206" rx="7" ry="3" fill="#3a2a1e"/><ellipse cx="8" cy="206" rx="7" ry="3" fill="#3a2a1e"/>`;

  // Tunic or doublet, belt and pouch.
  svg += `<path d="M-19 114C-8 108 8 108 19 114L24 176C8 181 -8 181 -24 176Z" fill="${sleeve}"/><path d="M-6 110L0 119L6 110" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.4"/>`;
  if (has(level, "doublet")) svg += `<path d="M-17 128L-12 124L-7 128L-2 124L3 128L8 124L13 128L17 124M-22 170L-16 166L-10 170L-4 166L2 170L8 166L14 170L20 166" fill="none" stroke="${gold}" stroke-width="1.1"/>${[132, 141, 160].map(y => `<circle cx="0" cy="${y}" r="1.3" fill="${gold}"/>`).join("")}`;
  if (has(level, "boots")) svg += `<rect x="-22.5" y="150" width="45" height="5" rx="1" fill="#4a2c18"/><rect x="-3" y="149.5" width="6" height="6" fill="none" stroke="${gold}" stroke-width="1.3"/><rect x="11" y="153" width="9" height="11" rx="2" fill="#6b4428"/><path d="M11 156H20" stroke="#4a2c18" stroke-width="1.4"/>`;

  // The guitar, held across the body.
  const inlay = has(level, "inlay"), golden = has(level, "golden"), silver = has(level, "silver");
  const strings = golden ? "#ffe9a0" : silver ? "#f4f6ff" : "#e6dccb";
  const ribbon = skills.technique ?? 1;
  svg += `<g transform="translate(4 148) rotate(28)">
    <path d="M-24 0C-24 -10 -18 -13 -11 -12.5C-5 -12 -3 -8 1 -8.5C6 -9 8 -16 14 -16C24 -16 29 -8 29 0C29 8 24 16 14 16C8 16 6 9 1 8.5C-3 8 -5 12 -11 12.5C-18 13 -24 10 -24 0Z" fill="${inlay ? "#a8612f" : "#c8915a"}" stroke="${golden ? gold : "#7a4b25"}" stroke-width="${golden ? 1.6 : 1}"/>
    <circle cx="-6" cy="0" r="4.3" fill="#2a1a10"/>${inlay ? `<circle cx="-6" cy="0" r="6.2" fill="none" stroke="${gold}" stroke-width="1.1" stroke-dasharray="1.4 1"/>` : ""}
    <rect x="15" y="-5" width="3" height="10" rx="1" fill="#3b2416"/>
    <rect x="-62" y="-2.6" width="40" height="5.2" fill="#5a381f"/>${[-56, -50, -44, -38, -32].map(x => `<path d="M${x} -2.6V2.6" stroke="#cdb98d" stroke-width=".6"/>`).join("")}
    <path d="M-62 -3.4L-75 -4.6L-76 4.6L-62 3.4Z" fill="#4a2c18"/>${[[-66, -5.4], [-71, -5.8], [-66, 5.4], [-71, 5.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#d9c27a"/>`).join("")}
    ${golden ? `<path class="bard-glow" d="M-74 0H16" stroke="#ffe9a0" stroke-width="3.5" opacity=".3"/>` : ""}
    <g class="bard-strings${silver || golden ? " is-shining" : ""}">${[-1.6, -.5, .5, 1.6].map(y => `<path d="M-74 ${y}H16" stroke="${strings}" stroke-width=".45"/>`).join("")}</g>
    ${ribbon >= companionFirst ? `<path class="bard-ribbon" d="M-73 -4C-79 3 -72 9 -79 17M-73 -4C-76 4 -69 11 -73 19" fill="none" stroke="${ribbon >= companionSecond ? gold : "#c8443c"}" stroke-width="2.2" stroke-linecap="round"/>` : ""}
  </g>`;

  // Arms and hands over the guitar. The strumming arm moves.
  svg += `<path d="M-17 118C-28 122 -34 124 -40 124" fill="none" stroke="${sleeve}" stroke-width="8" stroke-linecap="round"/><circle cx="-40" cy="124" r="4.8" fill="${skin}"/>`;
  svg += `<g class="bard-strum"><path d="M17 118C27 126 30 136 26 142C22 148 16 150 11 152" fill="none" stroke="${sleeve}" stroke-width="8" stroke-linecap="round"/><circle cx="11" cy="152" r="4.8" fill="${skin}"/></g>`;
  if (has(level, "plume")) svg += `<circle cx="0" cy="113" r="3.2" fill="${gold}"/><circle cx="0" cy="113" r="1.4" fill="#c8443c"/>`;

  // The head.
  svg += `<rect x="-5" y="103" width="10" height="9" fill="${skin}"/><path d="M-5 108H5" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`;
  svg += `<circle cx="-23.5" cy="87" r="4.5" fill="${skin}"/><circle cx="23.5" cy="87" r="4.5" fill="${skin}"/><circle cx="0" cy="84" r="24" fill="${skin}"/>`;
  svg += `<g class="bard-eyes"><ellipse cx="-8.5" cy="86" rx="2.3" ry="3.1" fill="#2a1d16"/><ellipse cx="8.5" cy="86" rx="2.3" ry="3.1" fill="#2a1d16"/><circle cx="-7.7" cy="84.8" r=".8" fill="#fff"/><circle cx="9.3" cy="84.8" r=".8" fill="#fff"/></g>`;
  svg += `<path d="M-12 79.5Q-8.5 77.5 -5 79.5M5 79.5Q8.5 77.5 12 79.5" fill="none" stroke="${hair}" stroke-width="1.5" stroke-linecap="round"/>`;
  svg += `<circle cx="-14" cy="93" r="3.8" fill="#e9897a" opacity=".45"/><circle cx="14" cy="93" r="3.8" fill="#e9897a" opacity=".45"/>`;
  svg += `<path d="M-1 90Q0 92.4 1.6 91.2" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".9"/><path d="M-5 97.5Q0 101.5 5 97.5" fill="none" stroke="#6b3324" stroke-width="1.5" stroke-linecap="round"/>`;

  // Hair.
  if (look.style === 2) svg += [[-21, 76, 7], [-14, 64, 8], [-2, 59, 8.5], [11, 61, 8], [20, 70, 7.5], [24, 80, 5.5], [-24, 82, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/>`).join("");
  else svg += `<path d="M-25 84C-27 60 -12 56 0 56C14 56 28 62 25 84C22 73 13 68 2 69C-6 69 -12 73 -16 76C-19 78 -22 80 -25 84Z" fill="${hair}"/>`;
  if (look.style === 1) svg += `<path d="M-25 80C-27 95 -24 104 -20 108L-18 86ZM25 80C27 95 24 104 20 108L18 86Z" fill="${hair}"/>`;

  // A hat with a feather, and at the top a laurel crown in its place.
  if (has(level, "laurel")) {
    svg += Array.from({ length: 9 }, (_, i) => {
      const angle = 200 + i * 17.5, rad = angle * Math.PI / 180, x = (Math.cos(rad) * 24).toFixed(1), y = (82 + Math.sin(rad) * 24).toFixed(1);
      return `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" transform="rotate(${(angle + 90).toFixed(0)} ${x} ${y})" fill="#d6b24e" stroke="#8a6a1e" stroke-width=".6"/>`;
    }).join("");
  } else if (has(level, "hat")) {
    const plume = has(level, "plume");
    svg += `<g class="bard-feather"><path d="M14 59C${plume ? "22 42 32 26 50 14C45 30 34 46 17 61" : "21 46 29 33 42 23C38 35 30 47 16 61"}Z" fill="${plume ? "#c8443c" : "#ecd88f"}"/><path d="M15 60C${plume ? "24 45 36 28 48 17" : "22 48 30 36 40 26"}" fill="none" stroke="${plume ? gold : "#b39a4e"}" stroke-width=".8"/></g>`;
    svg += `<path d="M-19 66C-21 48 -6 38 10 41C20 43 26 50 22 58C20 61 18 64 17 66Z" fill="${cloakDark}"/><ellipse cx="0" cy="66" rx="27" ry="5" fill="${cloakDark}"/><path d="M-18.5 62.5L17 62.5L17.5 65.5L-19 65.5Z" fill="${plume ? gold : "#7a5233"}"/>`;
  }

  // The songbird (Ear) on the shoulder.
  const ear = skills.ear ?? 1;
  if (ear >= companionFirst) svg += `<g transform="translate(-27 106)"><g class="bard-bird">
      <path d="M-6 0L-12 -3L-11 2Z" fill="#3f8db5"/><ellipse cx="0" cy="0" rx="6.2" ry="4.6" fill="#5fb0d6"/><path d="M-3 -1C0 -4 3 -3 4 0C2 1 -1 1.5 -3 -1Z" fill="#3f8db5"/>
      <circle cx="5" cy="-4" r="3.6" fill="#5fb0d6"/><path d="M8.2 -4.8L12 -3.8L8.2 -2.8Z" fill="#f0b542"/><circle cx="6" cy="-4.8" r=".8" fill="#1d1d1d"/>
      <path d="M-1 4.4V7M2 4.4V7" stroke="#8a6a3a" stroke-width=".8"/></g>${ear >= companionSecond ? note(9, -10, .4, "#bfe6f7") : ""}</g>`;
  return svg;
}

function campfire(streak) {
  const tier = fireOf(streak);
  let svg = `<g transform="translate(70 204)">`;
  if (tier) svg += `<ellipse cx="0" cy="2" rx="${30 + tier * 14}" ry="${7 + tier * 3}" fill="#ffb347" opacity="${.12 + tier * .06}"/>`;
  svg += `<path d="M-18 4L16 -4L18 1L-16 9Z" fill="#5a3a22"/><path d="M-18 -4L16 4L14 9L-20 1Z" fill="#6b4428"/>`;
  if (!tier) svg += `<circle cx="-4" cy="0" r="1.6" fill="#c8443c"/><circle cx="3" cy="1" r="1.2" fill="#e07a3a"/><path class="tale-smoke" d="M0 -4C-6 -12 6 -18 -1 -28" fill="none" stroke="#bdb5c9" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
  else {
    svg += `<g transform="scale(${[0, .55, .8, 1.1][tier]})"><g class="tale-fire"><path d="M0 -34C10 -22 16 -12 10 -2C6 4 -6 4 -10 -2C-16 -12 -8 -20 0 -34Z" fill="#f08a3a"/><path d="M0 -22C6 -14 9 -8 6 -2C4 2 -4 2 -6 -2C-9 -8 -4 -14 0 -22Z" fill="#ffd35a"/></g></g>`;
    if (tier === 3) svg += [[-6, 0], [4, .7], [0, 1.4]].map(([x, d]) => `<circle class="tale-spark" style="--d:${d}s" cx="${x}" cy="-30" r="1.2" fill="#ffd35a"/>`).join("");
  }
  return svg + `</g>`;
}

function companionsAround(hero) {
  const skills = skillLevels(hero);
  const reading = skills.reading ?? 1, rhythm = skills.rhythm ?? 1, harmony = skills.harmony ?? 1, repertoire = skills.repertoire ?? 1;
  let svg = "";
  if (harmony >= companionFirst) svg += [[112, 74, 0], [206, 60, 1.1], [226, 104, 2.2]].slice(0, harmony >= companionSecond ? 3 : 1).map(([x, y, d]) =>
    `<g class="tale-light" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="9" fill="#fff2b8" opacity=".25"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff6d0"/></g>`).join("");
  if (reading >= companionFirst) {
    svg += `<path d="M240 156V206M240 200L230 209M240 200L250 209" stroke="#3b2a1e" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="rotate(-8 240 148)"><rect x="223" y="137" width="34" height="22" rx="1.5" fill="#3b2a1e"/><rect x="226" y="139" width="28" height="18" fill="#f3ead6"/>
      ${[143, 146, 149, 152].map(y => `<path d="M228 ${y}H252" stroke="#8b7b62" stroke-width=".45"/>`).join("")}<circle cx="232" cy="146" r="1.1" fill="#3b2a1e"/><circle cx="238" cy="148" r="1.1" fill="#3b2a1e"/><circle cx="245" cy="144.5" r="1.1" fill="#3b2a1e"/></g>`;
    if (reading >= companionSecond) svg += `<circle cx="259" cy="128" r="10" fill="#ffcf5a" opacity=".18"/><rect x="257" y="130" width="4" height="9" fill="#efe6cf"/><path class="tale-flame" d="M259 121C262 125 262 128 259 130C256 128 256 125 259 121Z" fill="#ffcf5a"/>`;
  }
  if (rhythm >= companionFirst) svg += `<g class="tale-drum${rhythm >= companionSecond ? " is-glowing" : ""}">${rhythm >= companionSecond ? `<ellipse cx="112" cy="192" rx="18" ry="8" fill="#ffcf5a" opacity=".25"/>` : ""}<rect x="100" y="190" width="24" height="15" rx="2" fill="#8a3a2a"/><path d="M100 194L106 201L112 194L118 201L124 194" fill="none" stroke="#e8dcc4" stroke-width=".8"/><ellipse cx="112" cy="205" rx="12" ry="3.6" fill="#6e2c20"/><ellipse cx="112" cy="190" rx="12" ry="3.6" fill="#e8dcc4" stroke="#5a3a22" stroke-width=".8"/></g>`;
  if (repertoire >= companionFirst) {
    const books = repertoire >= companionSecond ? ["#6e3b7d", "#2f6b45", "#8b2c3c"] : ["#6e3b7d"];
    svg += books.map((color, i) => `<rect x="${196 + i * 2}" y="${198 - i * 7}" width="${28 - i * 3}" height="7" rx="1" fill="${color}"/><path d="M${198 + i * 2} ${201.5 - i * 7}H${222 - i}" stroke="#f3ead6" stroke-width="1"/>`).join("");
  }
  return svg;
}

// The bard in their scene at night. crop "card" is closer, for Today's banner; fill covers the box it
// is drawn in, cropping the edges. cheer: a happy hop.
const crops = { scene: "0 0 320 240", card: "20 8 280 210" };
export function bard(hero, lookText, { crop = "scene", cheer = false, fill = false } = {}) {
  const look = parseLook(lookText);
  const id = uid();
  const view = crops[crop] ?? crops.scene;
  const notes = 2 + Math.min(3, Math.floor(hero.level / 12));
  const friend = hero.chapters && dragonOf(hero.chapters.list).state === "friend";
  return `<svg class="bard${cheer ? " is-cheering" : ""}" viewBox="${view}"${fill ? ' preserveAspectRatio="xMidYMin slice"' : ""} role="img" aria-label="${esc(describeBard(hero))}" focusable="false">
    <defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151231"/><stop offset=".55" stop-color="#33285a"/><stop offset=".82" stop-color="#6e4a6e"/><stop offset="1" stop-color="#c2785a"/></linearGradient><radialGradient id="${id}-aura"><stop offset=".35" stop-color="#ffe9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd977" stop-opacity="0"/></radialGradient></defs>
    <rect width="320" height="240" fill="url(#${id}-sky)"/>
    ${stars.map(([x, y, r, d]) => `<circle class="tale-star" style="--d:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#fff8dc"/>`).join("")}
    <circle cx="268" cy="44" r="21" fill="#f7e9bd" opacity=".14"/><circle cx="268" cy="44" r="11" fill="#f7e9bd"/><circle cx="264" cy="41" r="2" fill="#e5d39c"/><circle cx="271" cy="48" r="1.4" fill="#e5d39c"/>
    <path d="M0 172C40 150 80 158 120 166C160 150 210 142 250 156C280 146 300 150 320 158V240H0Z" fill="#2a2348"/>
    <path d="M238 152V128H244V122H248V128H254V136H260V120H264V114H268V120H272V140H278V152Z" fill="#1f1a3a"/><rect x="262.5" y="126" width="2" height="3" fill="#ffd77a"/><rect x="246" y="134" width="2" height="3" fill="#ffd77a"/><path d="M266 114L266 106L272 109L266 111" fill="#c8443c"/>
    <path d="M0 192C50 178 100 186 140 190C190 182 250 176 320 186V240H0Z" fill="#33294d"/>
    <path d="M0 206C60 192 120 196 160 198C210 200 270 190 320 198V240H0Z" fill="#2c3a2a"/><path d="M0 206C60 192 120 196 160 198C210 200 270 190 320 198" fill="none" stroke="#45593f" stroke-width="1.5"/>
    ${campfire(hero.streak ?? 0)}
    ${friend ? `<g transform="translate(250 166) scale(.28)">${dragonShape("friend")}</g>` : ""}
    ${companionsAround(hero)}
    <g transform="translate(160 0)"><g class="bard-body">${figure(hero, look, id)}</g>
      ${Array.from({ length: notes }, (_, i) => note(26 + (i % 2) * 14, 128 - i * 4, (i * 1.3).toFixed(1))).join("")}
      ${cheer ? [[-34, 60], [36, 56], [-20, 40], [24, 34]].map(([x, y], i) => star4(x, y, 6, "#ffe28a", "tale-sparkle", (i * .15).toFixed(2))).join("") : ""}
    </g>
  </svg>`;
}

// ---------------------------------------------------------------- the map

// Each land's landmark, drawn around 0, 0 in about 56 by 56: the map's stops, and the pictures of
// the modules (scenes.js).
export const landmarks = [
  // I: a cottage with smoke from the chimney
  `<rect x="-14" y="-8" width="28" height="20" fill="#e9d2a4" stroke="#6b4428"/><path d="M-18 -8L0 -24L18 -8Z" fill="#a8452f" stroke="#6b4428"/><rect x="-4" y="2" width="8" height="10" fill="#6b4428"/><rect x="6" y="-3" width="5" height="5" fill="#ffd77a" stroke="#6b4428" stroke-width=".8"/><rect x="8" y="-22" width="5" height="9" fill="#8a5a3a"/><path class="tale-smoke" d="M10.5 -24C7 -29 13 -32 9 -37" fill="none" stroke="#9a8f86" stroke-width="1.6" stroke-linecap="round"/>`,
  // II: a wood
  `<path d="M-16 12L-8 -14L0 12Z" fill="#3f6b3a" stroke="#2c4a28"/><path d="M-2 12L8 -22L18 12Z" fill="#4c7d44" stroke="#2c4a28"/><path d="M-22 12L-15 -4L-8 12Z" fill="#5d8b4c" stroke="#2c4a28"/>`,
  // III: a bridge over a river
  `<path d="M-24 12C-16 8 -8 14 0 10C8 6 16 12 24 8" fill="none" stroke="#5b8fb0" stroke-width="3"/><path d="M-20 4C-12 -14 12 -14 20 4" fill="none" stroke="#8a6a4a" stroke-width="4"/><path d="M-20 4V10M20 4V10" stroke="#8a6a4a" stroke-width="3"/><path d="M-14 -5V2M-6 -9V1M2 -10V1M10 -8V1" stroke="#6b4428" stroke-width="1.4"/>`,
  // IV: a bell tower
  `<rect x="-9" y="-12" width="18" height="26" fill="#cbbfa8" stroke="#6b5a48"/><path d="M-12 -12L0 -30L12 -12Z" fill="#2f4683" stroke="#1c2b57"/><path d="M0 -30V-38L7 -35L0 -33" fill="#c8443c"/><path d="M-4 4C-4 -4 4 -4 4 4L5 6H-5Z" fill="#d6a83a" stroke="#6b5a48" stroke-width=".8"/>`,
  // V: misty peaks
  `<path d="M-26 12L-10 -18L4 12Z" fill="#8a8aa0" stroke="#55556a"/><path d="M-6 12L12 -26L28 12Z" fill="#9c9cb3" stroke="#55556a"/><path d="M12 -26L6 -14L10 -16L13 -12L17 -16L20 -12Z" fill="#fff"/><path d="M-10 -18L-14 -10L-10 -12L-7 -9Z" fill="#fff"/><path d="M-24 4H-4M6 0H24" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/>`,
  // VI: a windmill
  `<path d="M-7 14L-5 -10H5L7 14Z" fill="#e9d2a4" stroke="#6b4428"/><path d="M-6 -10L0 -18L6 -10Z" fill="#a8452f" stroke="#6b4428"/><g transform="translate(0 -12)"><g class="tale-sails"><path d="M0 0L-14 -14M0 0L14 -14M0 0L14 14M0 0L-14 14" stroke="#6b4428" stroke-width="2.2"/></g></g><circle cx="0" cy="-12" r="2" fill="#6b4428"/>`,
  // VII: a village
  `<rect x="-22" y="-2" width="18" height="14" fill="#e9d2a4" stroke="#6b4428"/><path d="M-25 -2L-13 -14L-1 -2Z" fill="#a8452f" stroke="#6b4428"/><rect x="2" y="-6" width="20" height="18" fill="#dcc394" stroke="#6b4428"/><path d="M-1 -6L12 -20L25 -6Z" fill="#8a3a2a" stroke="#6b4428"/><rect x="9" y="2" width="6" height="10" fill="#6b4428"/><rect x="-16" y="3" width="5" height="5" fill="#ffd77a"/>`,
  // VIII: a castle
  `<rect x="-20" y="-6" width="40" height="18" fill="#c9bda5" stroke="#6b5a48"/><rect x="-24" y="-18" width="10" height="30" fill="#bcae94" stroke="#6b5a48"/><rect x="14" y="-18" width="10" height="30" fill="#bcae94" stroke="#6b5a48"/><path d="M-24 -18H-14M14 -18H24" stroke="#6b5a48" stroke-width="2" stroke-dasharray="2 2"/><path d="M-5 12V2C-5 -2 5 -2 5 2V12Z" fill="#6b4428"/><path d="M19 -18V-28L26 -25L19 -23" fill="#2f4683"/>`,
  // IX: a camp with a fire
  `<path d="M-24 12L-10 -14L4 12Z" fill="#c8915a" stroke="#6b4428"/><path d="M-10 -14L-14 12M-10 -14L-6 12" stroke="#6b4428"/><path d="M14 12L22 8M14 8L22 12" stroke="#6b4428" stroke-width="2"/><path d="M18 -4C22 1 23 4 21 7C19 9 17 9 15 7C13 4 15 1 18 -4Z" fill="#f08a3a"/>`,
  // X: sun and olive trees
  `<circle cx="10" cy="-16" r="8" fill="#f0b542"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<path d="M${(10 + Math.cos(r) * 11).toFixed(1)} ${(-16 + Math.sin(r) * 11).toFixed(1)}L${(10 + Math.cos(r) * 14).toFixed(1)} ${(-16 + Math.sin(r) * 14).toFixed(1)}" stroke="#f0b542" stroke-width="1.6"/>`; }).join("")}<ellipse cx="-12" cy="0" rx="10" ry="7" fill="#8a9a5b" stroke="#5a6a3a"/><rect x="-13" y="6" width="2.4" height="7" fill="#6b4428"/><ellipse cx="8" cy="4" rx="7" ry="5" fill="#97a866" stroke="#5a6a3a"/><rect x="7" y="8" width="2" height="5" fill="#6b4428"/>`,
  // XI: a palace of arches
  `<rect x="-24" y="-10" width="48" height="22" fill="#ead7b0" stroke="#8a6a4a"/>${[-17, -6, 5, 16].map(x => `<path d="M${x - 4} 12V2C${x - 4} -4 ${x + 4} -4 ${x + 4} 2V12Z" fill="#8a3a2a"/>`).join("")}<path d="M-26 -10H26L22 -16H-22Z" fill="#c8915a" stroke="#8a6a4a"/><path d="M0 -16V-26M-3 -22H3" stroke="#8a6a4a" stroke-width="1.6"/>`,
  // XII: a stage under a great star
  `<path d="M-26 12H26L22 2H-22Z" fill="#8a3a2a" stroke="#5a2a1e"/><path d="M-22 2V-14C-14 -8 -8 -8 -4 -14M22 2V-14C14 -8 8 -8 4 -14" fill="none" stroke="#c8443c" stroke-width="2.4"/><path d="M0 -30L3.5 -21L13 -21L5.5 -15.5L8.5 -6.5L0 -12L-8.5 -6.5L-5.5 -15.5L-13 -21L-3.5 -21Z" fill="#f0c94e" stroke="#a8832a" stroke-width=".8"/>`
];

// The journey as a map: twelve lands and the dragon's lair. compact: a window around where you
// are, for the Today card.
export function journeyMap(hero, lookText, { compact = false } = {}) {
  const list = hero.chapters.list;
  const stops = list.length + 1;
  const width = 1320, step = (width - 140) / (stops - 1);
  const points = Array.from({ length: stops }, (_, i) => [Math.round(70 + i * step), i % 2 ? 112 : 192]);
  const currentIndex = list.findIndex(chapter => chapter.state === "current");
  const here = currentIndex < 0 ? list.length : currentIndex;
  const curve = to => points.slice(0, to + 1).map(([x, y], i, all) => i === 0 ? `M${x} ${y}` : `C${Math.round(all[i - 1][0] + step / 2)} ${all[i - 1][1]} ${Math.round(x - step / 2)} ${y} ${x} ${y}`).join("");
  const look = parseLook(lookText);
  const [, cloak, cloakDark] = looks.cloak[look.cloak];
  const dragon = dragonOf(list);
  const [hx, hy] = points[here];
  const view = compact ? `${Math.max(0, Math.min(width - 560, hx - 250))} 26 560 244` : `0 0 ${width} 300`;

  let svg = `<svg class="tale-map-svg" viewBox="${view}" role="group" aria-label="Map of the journey: twelve lands, one for each module, and the dragon’s lair" focusable="false">
    <rect width="${width}" height="300" fill="#f1e2bf"/>
    <path d="M0 262C120 252 200 272 320 264S560 252 700 268S980 256 1320 264V300H0Z" fill="#cfe0dc" opacity=".55"/><path d="M40 276C60 272 80 280 100 276M520 280C540 276 560 284 580 280M960 274C980 270 1000 278 1020 274" fill="none" stroke="#6f9aa8" stroke-width="1.2"/>
    ${[[150, 40], [430, 28], [690, 38], [960, 30]].map(([x, y]) => `<path d="M${x - 30} ${y + 18}L${x - 14} ${y}L${x} ${y + 18}M${x - 8} ${y + 18}L${x + 8} ${y - 4}L${x + 26} ${y + 18}" fill="none" stroke="#b49a6a" stroke-width="1.2"/>`).join("")}
    <path d="${curve(stops - 1)}" fill="none" stroke="#9a7a4a" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
    ${here > 0 ? `<path d="${curve(here)}" fill="none" stroke="#c99a2e" stroke-width="4" stroke-linecap="round"/>` : ""}
    <g transform="translate(1150 46)"><circle r="20" fill="none" stroke="#9a7a4a"/><path d="M0 -24L4 0L0 24L-4 0Z" fill="#9a7a4a"/><path d="M-24 0L0 -3L24 0L0 3Z" fill="#b49a6a"/><text y="-28" text-anchor="middle" class="map-num" font-size="11">N</text></g>`;

  list.forEach((chapter, i) => {
    const [x, y] = points[i];
    const { state } = chapter;
    const land = landOf(chapter.id);
    const stars = chapter.stars ?? 0;
    const label = `Chapter ${roman(chapter.number)}, ${land.name}: ${chapter.title}. ${state === "done" ? `${chapter.boss.name} beaten` : state === "current" ? `You are here. Boss: ${chapter.boss.name}` : "Ahead"}.${stars ? ` ${starsLabel(stars)}.` : ""}`;
    svg += `<a class="map-node is-${state}" href="#module/${chapter.id}" aria-label="${esc(label)}"${state === "current" ? ` aria-current="step"` : ""}><title>${esc(label)}</title>
      ${state === "current" ? `<circle class="map-glow" cx="${x}" cy="${y}" r="40" fill="#ffd977" opacity=".45"/>` : ""}
      <circle class="map-ring" cx="${x}" cy="${y}" r="30" fill="${state === "ahead" ? "#ead8b0" : "#f7ecd2"}" stroke="${state === "done" ? "#c99a2e" : state === "current" ? "#b4381b" : "#b49a6a"}" stroke-width="${state === "ahead" ? 1.4 : 3}"/>
      <g transform="translate(${x} ${y - 2})">${landmarks[i % landmarks.length]}</g>
      ${state === "ahead" ? `<path d="M${x - 30} ${y + 4}C${x - 24} ${y - 6} ${x - 12} ${y - 4} ${x - 8} ${y - 2}C${x - 2} ${y - 12} ${x + 14} ${y - 10} ${x + 16} ${y - 2}C${x + 26} ${y - 4} ${x + 32} ${y + 4} ${x + 28} ${y + 10}H${x - 28}Z" fill="#f4ead2" opacity=".7"/>` : ""}
      ${state === "done" ? `<g transform="translate(${x + 18} ${y - 36})"><path d="M0 0V22" stroke="#6b4428" stroke-width="1.6"/><path d="M0 0L14 4L0 9Z" fill="#c99a2e"/></g>` : ""}
      <text x="${x}" y="${y + 47}" text-anchor="middle" class="map-num">${roman(chapter.number)}</text>
      ${stars || state !== "ahead" ? `<g class="map-stars">${Array.from({ length: duelStarCount }, (_, s) => `<path d="${star5(x - 16 + s * 16, y + 61, 7)}" fill="${s < stars ? starOn[0] : "#f7ecd2"}" stroke="${s < stars ? starOn[1] : "#b49a6a"}" stroke-width="1.3" stroke-linejoin="round"/>`).join("")}</g>` : ""}
    </a>`;
  });

  // The dragon's lair at the end of the road.
  const [lx, ly] = points[list.length];
  svg += `<g class="map-lair is-${dragon.state}" role="img" aria-label="${esc(`${lair.name}: ${lair.text} ${dragon.line}`)}">
      <path d="M${lx - 52} ${ly + 22}L${lx - 14} ${ly - 46}L${lx + 6} ${ly - 18}L${lx + 20} ${ly - 36}L${lx + 54} ${ly + 22}Z" fill="#8a8295" stroke="#55556a" stroke-width="1.4"/>
      <path d="M${lx - 14} ${ly - 46}L${lx - 22} ${ly - 30}L${lx - 14} ${ly - 34}L${lx - 8} ${ly - 28}Z" fill="#fff"/>
      <path d="M${lx - 12} ${ly + 22}C${lx - 12} ${ly + 4} ${lx + 12} ${ly + 4} ${lx + 12} ${ly + 22}Z" fill="#2a2030"/>
      <g transform="translate(${lx - 40} ${ly - 20}) scale(.32)">${dragonShape(dragon.state)}</g>
      <text x="${lx}" y="${ly + 47}" text-anchor="middle" class="map-num">${dragon.state === "friend" ? "Freed" : "Lair"}</text>
    </g>`;

  // The bard, standing where you are, with the land's boss lurking ahead.
  const current = list[currentIndex];
  if (current) svg += `<g transform="translate(${hx + 44} ${hy + 4}) scale(.34)"><g class="map-boss">${bossShape(landOf(current.id))}</g></g>`;
  const bx = current ? hx - 44 : hx - 70;
  svg += `<g transform="translate(${bx} ${hy + 2})"><g class="map-bard">
      <ellipse cx="0" cy="18" rx="9" ry="2.4" fill="#000" opacity=".25"/>
      <path d="M-9 -2C-12 6 -13 14 -11 18H11C13 14 12 6 9 -2C4 -5 -4 -5 -9 -2Z" fill="${hero.level >= 2 ? cloak : "#d3bb92"}"/>
      <circle cx="0" cy="-9" r="7.5" fill="${looks.skin[look.skin][1]}"/>
      ${hero.level >= 6 && hero.level < 47 ? `<path d="M-7 -12C-7 -19 2 -22 7 -16C8 -14 8 -13 8 -12Z" fill="${cloakDark}"/><ellipse cx="0" cy="-12" rx="9" ry="1.8" fill="${cloakDark}"/>` : `<path d="M-7.5 -9C-8 -17 8 -17 7.5 -9C5 -13 -5 -13 -7.5 -9Z" fill="${looks.hair[look.hair][1]}"/>`}
      <path d="M2 4L14 -6" stroke="#8a5a2e" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="3" cy="5" rx="5" ry="3.4" transform="rotate(-38 3 5)" fill="#c8915a"/>
    </g></g>
    <g transform="translate(${hx} ${hy - 54})"><path d="M-60 -12H60L54 0L60 12H-60L-54 0Z" fill="#b4381b"/><path d="M-60 -12L-66 -18V6L-60 12Z" fill="#7a2a1e"/><path d="M60 -12L66 -18V6L60 12Z" fill="#7a2a1e"/><text y="4.5" text-anchor="middle" class="map-here-text">${current ? "You are here" : "Journey done"}</text></g>
  </svg>`;
  return svg;
}

// ---------------------------------------------------------------- the duel

// The bard facing a boss on a night field, for a duel (tool-duel.js). chapter: the boss's chapter,
// or null for a friendly spar with Hushwing at the end of the road. The duel sets classes on the
// picture's wrapper: is-hit and is-crit (the bard's note strikes), is-struck (the boss strikes
// back), is-won and is-lost; is-raging while the boss rages (a red glow behind it), is-charged
// while a Power chord waits (a glow on the guitar), and is-wind, is-sight or is-chord for a
// moment when a power is used (sparkles round the bard).
export function duelArena(hero, lookText, chapter) {
  const look = parseLook(lookText);
  const id = uid();
  const land = chapter ? landOf(chapter.id) : null;
  const tint = land?.tint ?? "#2f7458";
  const label = chapter ? `Your bard faces ${chapter.boss.name} in ${land.name}.` : `Your bard spars with ${dragonName}, the friendly dragon.`;
  const foe = chapter
    ? `<g transform="translate(298 0)"><g class="duel-foe"><g transform="translate(0 131) scale(-1.9 1.9)"><g class="boss-body">${bossShape(land)}</g></g></g></g>`
    : `<g transform="translate(180 72)"><g class="duel-foe"><g transform="scale(.86)"><g class="dragon-body">${dragonShape("friend")}</g></g></g></g>`;
  return `<svg class="duel-arena" viewBox="0 0 400 220" role="img" aria-label="${esc(label)}" focusable="false">
    <defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151231"/><stop offset=".6" stop-color="#33285a"/><stop offset="1" stop-color="#6e4a6e"/></linearGradient><radialGradient id="${id}-aura"><stop offset=".35" stop-color="#ffe9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd977" stop-opacity="0"/></radialGradient><radialGradient id="${id}-foe"><stop offset="0" stop-color="${tint}" stop-opacity=".75"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient><radialGradient id="${id}-rage"><stop offset="0" stop-color="#ff4a2e" stop-opacity=".85"/><stop offset=".55" stop-color="#c8241a" stop-opacity=".35"/><stop offset="1" stop-color="#c8241a" stop-opacity="0"/></radialGradient><radialGradient id="${id}-charge"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset=".5" stop-color="#ffd34d" stop-opacity=".45"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="220" fill="url(#${id}-sky)"/>
    ${stars.map(([x, y, r, d]) => `<circle class="tale-star" style="--d:${d}s" cx="${Math.round(x * 1.25)}" cy="${Math.round(y * .8)}" r="${r}" fill="#fff8dc"/>`).join("")}
    <circle cx="176" cy="40" r="17" fill="#f7e9bd" opacity=".14"/><circle cx="176" cy="40" r="9" fill="#f7e9bd"/><circle cx="173" cy="37" r="1.6" fill="#e5d39c"/>
    <ellipse cx="300" cy="150" rx="120" ry="80" fill="url(#${id}-foe)"/>
    <ellipse class="duel-rage" cx="296" cy="142" rx="104" ry="84" fill="url(#${id}-rage)"/>
    <path d="M0 168C50 150 110 160 160 164C220 150 290 146 400 160V220H0Z" fill="#2a2348"/>
    <path d="M0 196C70 186 140 192 200 194C260 196 330 186 400 192V220H0Z" fill="#2c3a2a"/><path d="M0 196C70 186 140 192 200 194C260 196 330 186 400 192" fill="none" stroke="#45593f" stroke-width="1.5"/>
    ${foe}
    <g transform="translate(100 13) scale(.9)"><g class="duel-bard"><g class="bard-body">${figure(hero, look, id)}</g></g></g>
    <circle class="duel-charge" cx="122" cy="150" r="44" fill="url(#${id}-charge)"/>
    <g class="duel-magic">${[[56, 76], [148, 70], [46, 134], [154, 126], [102, 34], [128, 176]].map(([x, y], i) => star4(x, y, 7, "#fff6d0", "duel-spark", (i * .12).toFixed(2))).join("")}</g>
    <g transform="translate(116 142)"><g class="duel-bolt"><circle r="13" fill="#ffe9a0" opacity=".3"/><g transform="scale(1.7) translate(-2 4)">${glyph("#fff1b8")}</g></g></g>
    <g transform="translate(262 120)"><g class="duel-burst">${star4(0, 0, 26, "#fff4c2")}${star4(0, 0, 13, "#ffd34d")}</g></g>
    <text class="duel-crit-text" x="262" y="66" text-anchor="middle">Critical!</text>
    <g transform="translate(236 118)"><g class="duel-shot"><circle r="12" fill="#c8443c" opacity=".35"/><g transform="scale(1.7) translate(-2 4)">${glyph("#2a1530")}</g><path d="M-14 -8L-9 -4L-14 0M14 -6L9 -2L14 2" fill="none" stroke="#ff9a8a" stroke-width="1.6" stroke-linecap="round"/></g></g>
    <g class="duel-stars">${[[60, 60], [140, 52], [76, 34], [124, 30]].map(([x, y], i) => star4(x, y, 7, "#ffe28a", "tale-sparkle", (i * .15).toFixed(2))).join("")}</g>
  </svg>`;
}
