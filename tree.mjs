// The moment a tree is planted plus the GitHub username decide everything about it.
// Decorations hang one by one, in fixed slots, as the year's commits add up.
// No dependencies. Usage: PLANTED=2026-12-24T00:00:00Z node tree.mjs <username> [out.svg] [commits]
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ITEMS, PALETTE, PETS, TOPPERS } from "./catalog.mjs";

// Bump only to deliberately regrow everyone's tree.
const SEASON = "2026";
const NAME = /^[a-z\d][a-z\d-]{0,38}$/i;

// Each trait draws from its own stream, so adding a trait later never changes the existing ones.
function stream(name, trait) {
  let a = 2166136261;
  for (const c of `${SEASON}:${name.toLowerCase()}:${trait}`) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next();
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    weighted(list) {
      let roll = next() * list.reduce((s, x) => s + (x.chance ?? x.weight), 0);
      return list.find((x) => (roll -= x.chance ?? x.weight) < 0) ?? list.at(-1);
    },
  };
}

const SPECIES = [
  { name: "Evergreen", weight: 38, leaf: ["#1f7a43", "#23874b", "#1b6d3b"] },
  { name: "Blue Spruce", weight: 22, leaf: ["#2f6f8f", "#3a80a1", "#285f7c"] },
  { name: "Snow Fir", weight: 15, leaf: ["#7fa8b8", "#8db5c4", "#7199aa"] },
  { name: "Cherry Blossom", weight: 12, leaf: ["#e58bb0", "#f0a3c2", "#d6769d"] },
  { name: "Midnight", weight: 8, leaf: ["#57409a", "#6a50b3", "#473383"] },
  { name: "Golden", weight: 4, leaf: ["#d9a025", "#eebb42", "#c08a18"] },
  { name: "Rainbow", weight: 1, leaf: null },
];
const RAINBOW = ["#e8504a", "#f08c3a", "#eac53f", "#4fb061", "#3f8fd6", "#8a5fd0"];
const SKIES = [
  { name: "night", weight: 40, top: "#14224a", bottom: "#2a3d73" },
  { name: "aurora", weight: 20, top: "#0f1f3d", bottom: "#1d4a5c" },
  { name: "dusk", weight: 20, top: "#3a2a5e", bottom: "#c0688a" },
  { name: "full moon", weight: 20, top: "#101a38", bottom: "#26365f" },
];
const BAUBLES = [
  ["#e8433c", "#ffd54a", "#ffffff"], ["#6cc4ff", "#ffffff", "#b79cff"], ["#ff9ed2", "#ffe27a", "#8ff0c4"],
  ["#ffd54a", "#ff8a3c", "#e8433c"], ["#b9ff9e", "#6cc4ff", "#ff9ed2"],
];

const shade = (hex) => `#${hex.match(/\w\w/g).map((v) => Math.round(parseInt(v, 16) * 0.72).toString(16).padStart(2, "0")).join("")}`;
const n1 = (v) => +v.toFixed(1);
const rect = (x, y, w, h, fill) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"/>`;

export function pixels(rows, px, { y0 = 0, pal = PALETTE } = {}) {
  let s = "";
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/([^.])\1*/g)) s += rect(m.index * px, (y + y0) * px, m[0].length * px + 0.1, px + 0.1, pal[m[1]]);
  });
  return s;
}

// Silhouettes. Each returns the half-width of every row (-1 means bare trunk), which rows end a tier,
// and how far each row leans sideways.
function tiered(r, { tiers, rows, max, tuck }) {
  const half = [], ends = new Set();
  for (let t = 0; t < tiers; t++) {
    const from = Math.round((rows * t) / tiers), to = Math.round((rows * (t + 1)) / tiers);
    const end = Math.max(2, Math.round((max * (t + 1)) / tiers)), start = t === 0 ? 0 : Math.round(end * tuck);
    for (let i = from; i < to; i++) half.push(Math.round(start + ((end - start) * (i - from)) / Math.max(1, to - from - 1)));
    ends.add(to - 1);
  }
  return { half, ends };
}
const curve = (rows, f) => {
  const half = Array.from({ length: rows }, (_, i) => Math.round(f((i + 0.5) / rows)));
  return { half, ends: new Set([rows - 1]) };
};
const SHAPES = [
  { name: "Classic", weight: 24, grow: (r) => tiered(r, { tiers: r.int(2, 5), rows: r.int(17, 23), max: r.int(8, 14), tuck: 0.45 + r.next() * 0.25 }) },
  { name: "Slender", weight: 14, grow: (r) => tiered(r, { tiers: r.int(4, 7), rows: r.int(21, 24), max: r.int(5, 7), tuck: 0.6 }) },
  { name: "Pagoda", weight: 14, grow: (r) => tiered(r, { tiers: r.int(4, 5), rows: r.int(18, 21), max: r.int(10, 13), tuck: 0.2 }) },
  { name: "Teardrop", weight: 12, grow: (r) => { const w = r.int(7, 10); return curve(r.int(18, 21), (t) => w * Math.sin(Math.PI * Math.min(1, t * 1.02) ** 1.5) ** 0.8 + (t > 0.9 ? 2 : 0)); } },
  { name: "Lollipop", weight: 12, grow: (r) => {
    const w = r.int(7, 9), ball = 2 * w - r.int(1, 3), stem = r.int(3, 5);
    const { half } = curve(ball, (t) => w * Math.sqrt(1 - (2 * t - 1) ** 2));
    return { half: [...half, ...Array(stem).fill(-1)], ends: new Set([ball - 1]) };
  } },
  { name: "Windswept", weight: 12, grow: (r) => {
    const s = tiered(r, { tiers: r.int(3, 5), rows: r.int(18, 22), max: r.int(8, 11), tuck: 0.4 });
    const pull = r.int(3, 5) * (r.next() < 0.5 ? -1 : 1), n = s.half.length;
    return { ...s, lean: s.half.map((_, i) => Math.round(pull * (1 - i / n) ** 1.6)) };
  } },
  { name: "Ladder", weight: 12, grow: (r) => {
    const steps = r.int(5, 6), max = r.int(9, 12), half = [], ends = new Set();
    for (let t = 1; t <= steps; t++) {
      const w = Math.max(2, Math.round((max * t) / steps));
      half.push(w - 1, w, w, ...(t < steps ? [0] : []));
      ends.add(half.length - (t < steps ? 2 : 1));
    }
    return { half, ends };
  } },
];
function shape(id) {
  const { name, grow } = stream(id, "silhouette").weighted(SHAPES);
  const s = grow(stream(id, "shape"));
  return { shape: name, lean: s.half.map(() => 0), ...s };
}

// How the three leaf shades are laid out. Each returns a shade index.
const PATTERNS = [
  { name: "speckled", weight: 30, at: (_c, _r, _h, random) => random },
  { name: "sunlit", weight: 25, at: (c, _r, h) => (c < -h / 3 ? 1 : c > h / 3 ? 2 : 0) },
  { name: "striped", weight: 15, at: (c, r) => ((c + r + 90) % 6 < 3 ? 1 : 2) },
  { name: "zigzag", weight: 15, at: (c, r) => ((r + Math.abs(((c + 90) % 6) - 3)) % 4 < 2 ? 1 : 2) },
  { name: "banded", weight: 15, at: (_c, r) => [1, 0, 2][r % 3] },
];
const BASES = [{ name: "trunk", weight: 45 }, { name: "pot", weight: 30 }, { name: "basket", weight: 25 }];
const SNOW = [{ amount: 0.25, weight: 30 }, { amount: 1, weight: 45 }, { amount: 2, weight: 25 }];

function seed(name, planted) {
  if (!NAME.test(name)) throw new Error("not a valid GitHub username");
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(planted) || Number.isNaN(Date.parse(planted))) throw new Error("PLANTED must look like 2026-12-24T00:00:00Z");
  return `${planted}:${name}`;
}

export function traits(name, planted) {
  const id = seed(name, planted);
  const d = stream(id, "decor"), roll = stream(id, "items");
  const baubles = d.pick(BAUBLES), count = d.int(8, 16), garland = d.int(4, 8);
  return {
    species: stream(id, "species").weighted(SPECIES),
    pattern: stream(id, "pattern").weighted(PATTERNS),
    snow: stream(id, "snow").weighted(SNOW).amount,
    base: stream(id, "base").weighted(BASES).name,
    sky: stream(id, "sky").weighted(SKIES),
    topper: stream(id, "topper").weighted(TOPPERS),
    pet: stream(id, "pet").weighted(PETS),
    items: Array.from({ length: count }, () => roll.weighted(ITEMS)),
    baubles, count, garland,
    ...shape(id),
  };
}

// One new decoration every STEP commits.
export const STEP = 142;

// The seed fixes every slot and the order they fill in; commits only decide how many are filled.
export function renderTree(name, planted, commits = Infinity) {
  if (!(commits >= 0)) throw new Error("commits must be a non-negative number");
  const T = traits(name, planted), id = seed(name, planted);
  // Cells scale so that every tree fills the frame, however many rows it has.
  const PX = Math.floor(276 / T.half.length), CX = 300, TOP = 338 - T.half.length * PX;
  const leaf = stream(id, "leaf"), place = stream(id, "place"), scene = stream(id, "scene");

  // Ornaments: interior cells only, kept apart so they never overlap.
  const cells = T.half.flatMap((h, r) => (r < 2 ? [] : Array.from({ length: Math.max(0, 2 * h - 1) }, (_, i) => [r, i - h + 1 + T.lean[r]])));
  const spots = [];
  for (let tries = 0; tries < 400 && spots.length < T.count; tries++) {
    const [r, c] = place.pick(cells);
    if (spots.every(([a, b]) => Math.max(Math.abs(a - r), Math.abs(b - c)) >= 3)) spots.push([r, c]);
  }

  const bare = T.half.indexOf(-1), stemTop = bare < 0 ? 336 : TOP + bare * PX;
  let tree = T.shape === "Ladder" ? rect(CX - 6, TOP, 12, 276, "#6d4526") : "";
  tree += rect(CX - 25, stemTop, 50, 360 - stemTop, "#6d4526") + rect(CX - 25, stemTop, 16, 360 - stemTop, "#83552f");
  if (T.base === "pot") tree += rect(CX - 40, 336, 80, 9, "#d9483b") + rect(CX - 34, 345, 68, 17, "#b5362c") + rect(CX - 34, 351, 68, 4, "#ffd54a");
  if (T.base === "basket") {
    tree += rect(CX - 38, 338, 76, 24, "#c08a4a");
    for (let i = 0; i < 24; i++) if ((i + Math.floor(i / 8)) % 2) tree += rect(CX - 38 + (i % 8) * 9.5, 338 + Math.floor(i / 8) * 8, 9.5, 8, "#99682f");
  }
  const strings = ["", "", ""];
  T.half.forEach((half, r) => {
    for (let d = -half; d <= half; d++) {
      const c = d + T.lean[r], x = CX - PX / 2 + c * PX, y = TOP + r * PX, edge = Math.abs(d) === half;
      const hue = RAINBOW[Math.floor((r * RAINBOW.length) / T.half.length)], shades = T.species.leaf ?? [hue, hue, shade(hue)];
      tree += rect(x, y, PX + 0.1, PX + 0.1, shades[T.pattern.at(d, r, half, leaf.int(0, 2))]);
      const snowy = leaf.next() < T.snow * (T.ends.has(r) ? 0.4 : edge ? 0.45 : r === 0 ? 0.5 : 0);
      if (snowy) tree += rect(x, y, PX + 0.1, PX / 2, "#f4fbff");
      const free = !snowy && !edge && spots.every(([a, b]) => Math.abs(a - r) > 1 || Math.abs(b - c) > 1);
      if (free && (c + 2 * r + 70) % T.garland === 0)
        strings[Math.floor((r * 3) / T.half.length)] += `<rect class="bulb" style="animation-delay:-${n1(leaf.next() * 2)}s" x="${x + PX / 4}" y="${y + PX / 4}" width="${PX / 2}" height="${PX / 2}" fill="${leaf.pick(["#ffe27a", "#ff8a80", "#8fd8ff", "#b9ff9e"])}"/>`;
    }
  });
  // A small tree has fewer slots than rolls: the rarest finds get them, in the order they were rolled.
  const kept = new Set(T.items.map((item, i) => [item.chance, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, spots.length).map(([, i]) => i));
  const hanging = T.items.filter((_, i) => kept.has(i));
  const OP = PX * 0.3, ow = n1(8 * OP);
  const hung = spots.map(([r, c], i) => {
    const main = T.baubles[i % 3], pal = { ...PALETTE, 1: main, 2: T.baubles[(i + 1) % 3], 3: shade(main) };
    return `<g data-item="${hanging[i].name}" transform="translate(${n1(CX + c * PX - ow / 2)},${n1(TOP + (r + 0.5) * PX - ow / 2)})"><g class="orn" style="animation-delay:-${n1(i * 0.4)}s">${pixels(hanging[i].art, OP, { pal })}</g></g>`;
  });

  const gifts = [];
  let sky = "", flakes = "";
  for (let i = 0; i < 45; i++) sky += rect(scene.int(2, 596), scene.int(4, 300), 2, 2, scene.pick(["#dfe9ff", "#8fa3d6", "#8fa3d6"]));
  if (T.sky.name === "full moon") sky += `<circle cx="505" cy="72" r="26" fill="#fff4cf"/><circle cx="496" cy="66" r="5" fill="#ecdca9"/><circle cx="513" cy="81" r="4" fill="#ecdca9"/>`;
  if (T.sky.name === "aurora") sky += `<g class="aurora" fill="none" stroke-width="22" opacity=".35"><path d="M-20 90Q120 30 280 85T620 60" stroke="#5ff0b4"/><path d="M-20 125Q160 70 320 120T620 95" stroke="#7aa8ff"/></g>`;
  for (let i = 0; i < 40; i++) {
    const s = scene.int(2, 3);
    flakes += `<rect class="flake" style="animation-duration:${scene.int(7, 14)}s;animation-delay:-${scene.int(0, 14)}s" x="${scene.int(0, 596)}" y="-6" width="${s}" height="${s}" fill="#fff"/>`;
  }
  const spotsX = [232, 262, 326, 356];
  for (const gx of spotsX.slice(0, scene.int(1, 4))) {
    const w = scene.int(18, 28), h = scene.int(13, 22), y = 258 - h, [box, ribbon] = scene.pick([["#e0483e", "#ffe27a"], ["#3f7fd0", "#ffffff"], ["#9b5fc9", "#ffd1e8"], ["#2f9a5f", "#ff8a80"]]);
    const drawn = rect(gx, y, w, h, box) + rect(gx + w / 2 - 2, y, 4, h, ribbon) + rect(gx - 1, y, w + 2, 4, ribbon) + rect(gx + w / 2 - 6, y - 4, 5, 4, ribbon) + rect(gx + w / 2 + 1, y - 4, 5, 4, ribbon);
    gifts.push(`<g transform="translate(300,360) scale(1.7) translate(-300,-258)">${drawn}</g>`);
  }

  const F = T.pet, pal = { ...PALETTE, ...F.colors }, FP = 3.4, fw = n1(F.art[0].length * FP), fy = n1(394 - (F.art.length + F.legs[0].length) * FP);
  const ty = TOP - 18, tx = CX + T.lean[0] * PX;
  const friend = `<g class="walk"><g class="flip">${F.legs.map((l, i) => `<g class="leg${i}">${pixels(l, FP, { y0: F.art.length, pal })}</g>`).join("")}${pixels(F.art, FP, { pal })}</g></g>`;
  const topper = `<circle cx="${tx}" cy="${ty}" r="34" fill="#ffe27a" opacity=".16"/><g class="top"><g transform="translate(${tx - 22.5},${ty - 22.5})">${pixels(T.topper.art, 5)}</g></g>`;

  // Shuffle by username, then always finish with the topper.
  const order = stream(id, "order");
  const slots = [...strings.filter(Boolean), ...hung, ...gifts, friend].map((svg, z) => ({ svg, z, key: order.next() }))
    .sort((a, b) => a.key - b.key).concat({ svg: topper, z: 99 });
  const filled = Math.min(slots.length, Math.floor(commits / STEP));
  const items = slots.slice(0, filled).sort((a, b) => a.z - b.z).map((s) => `<g class="item">${s.svg}</g>`).join("\n");
  const progress = filled === slots.length ? "complete!" : `next at ${(filled + 1) * STEP} commits`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" role="img" aria-label="${name}'s Christmas tree: ${T.shape} ${T.species.name}">
<style>
text{font-family:ui-monospace,Menlo,Consolas,monospace}
.orn{animation:sway 3s ease-in-out infinite;transform-origin:${n1(ow / 2)}px 0}
.bulb{animation:blink 2s steps(1) infinite}
.top{transform-origin:${tx}px ${ty}px;animation:pulse 2s ease-in-out infinite}
.aurora{animation:drift 9s ease-in-out infinite}
.flake{animation:fall 10s linear infinite}
.leg0{animation:step .6s steps(1) infinite}
.leg1{opacity:0;animation:step .6s steps(1) -.3s infinite}
.walk{transform:translate(20px,${fy}px);animation:walk 28s linear infinite}
.flip{animation:flip 28s linear infinite}
@keyframes sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes blink{50%{opacity:.25}}
@keyframes pulse{50%{transform:scale(1.12)}}
@keyframes drift{50%{transform:translateY(12px)}}
@keyframes fall{to{transform:translate(14px,412px)}}
@keyframes step{0%{opacity:1}50%,100%{opacity:0}}
@keyframes walk{0%,100%{transform:translate(20px,${fy}px)}48%,52%{transform:translate(${n1(580 - fw)}px,${fy}px)}}
@keyframes flip{0%,49.9%{transform:none}50%,99.9%{transform:translate(${fw}px,0) scale(-1,1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.flake{display:none}}
</style>
<defs><clipPath id="clip"><rect width="600" height="400" rx="10"/></clipPath><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${T.sky.top}"/><stop offset="1" stop-color="${T.sky.bottom}"/></linearGradient></defs>
<g clip-path="url(#clip)">
<rect width="600" height="400" fill="url(#sky)"/>
${sky}
<path d="M0 352V344H90V338H210V334H390V338H500V344H600V400H0Z" fill="#dcebfa"/>
<path d="M0 362H140V356H460V362H600V400H0Z" fill="#f6fbff"/>
${tree}
${items}
<text x="16" y="26" font-size="14" font-weight="700" fill="#fff">${name}</text>
<text x="16" y="42" font-size="11" fill="#d5dff7">${T.shape} ${T.species.name}</text>
<text x="16" y="57" font-size="10" fill="#aebbe0">planted ${planted.slice(0, 10)}</text>
<text x="584" y="26" font-size="12" font-weight="700" text-anchor="end" fill="#fff">${filled}/${slots.length}</text>
<text x="584" y="42" font-size="11" text-anchor="end" fill="#d5dff7">${progress}</text>
${flakes}
</g>
</svg>
`;
}

// Contributions made during the season's year, from GitHub's own calendar.
export async function fetchCommits(name, token) {
  if (!token) throw new Error("set GITHUB_TOKEN, or pass a commit count");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers: { authorization: `bearer ${token}`, "user-agent": "xmas-tree" },
    body: JSON.stringify({
      query: "query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions}}}}",
      variables: { login: name, from: `${SEASON}-01-01T00:00:00Z`, to: `${SEASON}-12-31T23:59:59Z` },
    }),
  });
  const total = res.ok ? (await res.json()).data?.user?.contributionsCollection.contributionCalendar.totalContributions : undefined;
  if (total === undefined) throw new Error(`could not read contributions (HTTP ${res.status})`);
  return total;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [name, out = "tree.svg", count] = process.argv.slice(2);
  if (!name) {
    console.error("usage: PLANTED=<ISO time> node tree.mjs <username> [out.svg] [commits]");
    process.exit(1);
  }
  const planted = process.env.PLANTED ?? "";
  const t = traits(name, planted);
  const commits = count === undefined ? await fetchCommits(name, process.env.GITHUB_TOKEN) : Number(count);
  writeFileSync(out, renderTree(name, planted, commits));
  console.log(`${out}: ${name} (${commits}) -> ${t.shape} ${t.species.name}, ${t.pattern.name}, ${t.base}, ${t.sky.name}, ${t.topper.name}, ${t.pet.name}; items: ${t.items.map((i) => i.name).join(", ")}`);
}
