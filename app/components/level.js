// The endless path. Both the drawing and the physics read it from here.
// Heights are measured upwards from the base ground; x grows to the right.
//
// The world is cut into sections. Each one has its own ground height and may hold one feature,
// made of gaps in the ground, blocks to stand on, or a low barrier to crouch under.
// Every environment also has two mountains to climb.
import { ZONE } from "./biomes";
import { deal, mod, noise, shuffled, world } from "./random";

export { noise };

export const SECTION = 340;
export const PIT = -400; // the "floor" of a trench: too deep to stand on
export const CLEARANCE = 148; // room under a low barrier: enough crouched, not standing

const MOUNTAINS = [6, 12]; // where each climb starts inside an environment
const place = (i) => mod(i, ZONE);
const onMountain = (i) => MOUNTAINS.some((m) => place(i) === m || place(i) === m + 1);
const nearMountain = (i) => MOUNTAINS.some((m) => place(i) >= m - 1 && place(i) <= m + 2);

// Ground level of a section. Kept flat around mountains.
function level(i) {
  if (i === 0 || i === -1 || nearMountain(i)) return 0;
  return Math.floor(noise(i + 11) * 3) * 32;
}

// The kinds of obstacle. Positions are measured from the middle of the feature.
const block = (at, width, height, look) => ({ from: at - width / 2, to: at + width / 2, height, look });
const gap = (at, width) => ({ from: at - width / 2, to: at + width / 2 });

const KINDS = {
  trench: (n) => ({ gaps: [gap(0, 56 + n * 28)] }),
  stones: () => ({ gaps: [gap(-58, 54), gap(58, 54)] }), // a stepping stone in the middle
  small: () => ({ blocks: [block(0, 66, 34, "small")] }),
  medium: (n) => ({ blocks: [block(0, 42, 44 + n * 10, "medium")] }),
  big: () => ({ blocks: [block(0, 74, 54, "big")] }),
  steps: () => ({ blocks: [block(-34, 56, 32, "step"), block(22, 56, 64, "step")] }), // walk up, hop down
  double: () => ({ blocks: [block(-58, 40, 40, "medium"), block(52, 56, 34, "small")] }),
  barrier: () => ({ low: { from: -46, to: 46 } }),
  tunnel: () => ({ low: { from: -88, to: 60 } }), // a long way to creep, leaving room to jump after
};

// Obstacles are dealt in rounds, so there is always variety. null is a stretch to breathe.
const ROUND = ["trench", "stones", "small", "medium", "big", "steps", "double", "barrier", "tunnel", null, null];
const EASY = ["small", "barrier", "medium", "trench"]; // the first few, in a random order

export function feature(i) {
  if (i === 0 || onMountain(i)) return null;
  let type = i >= 1 && i <= EASY.length ? shuffled(EASY, 900)[i - 1] : deal(ROUND, i, 100);
  if (!type) return null;
  // Sparta is dry land: something to hop over stands where a trench would be.
  if (world.mod === "SPARTA") type = { trench: "medium", stones: "double" }[type] ?? type;
  // Stones and tunnels reach close to the section's end, so they never sit beside a ledge.
  if (level(i) !== level(i + 1)) type = { stones: "trench", tunnel: "barrier" }[type] ?? type;
  const shift = type === "stones" || type === "tunnel" ? 0 : noise(i + 333) * 40 - 30; // not on a grid
  return { type, centre: i * SECTION + 230 + shift, gaps: [], blocks: [], ...KINDS[type](noise(i + 71)) };
}

const within = (part, offset) => offset >= part.from && offset <= part.to;
const smooth = (t) => t * t * (3 - 2 * t);

// A mountain: up one side, across the top, down the other. n is 0 or 1.
export function mountain(zone, n) {
  const start = (zone * ZONE + MOUNTAINS[n]) * SECTION;
  return { start, end: start + 2 * SECTION, climb: 270, height: 115 + noise(zone * 2 + n + 900) * 55 };
}

export function mountainHeight(x) {
  const zone = Math.floor(x / (ZONE * SECTION));
  for (const n of [0, 1]) {
    const m = mountain(zone, n);
    if (x > m.start && x < m.end) {
      return m.height * smooth(Math.min(1, Math.min(x - m.start, m.end - x) / m.climb));
    }
  }
  return 0;
}

// The soil without any gaps: what the ground would be.
export function land(x) {
  const i = Math.floor(x / SECTION);
  const here = level(i);
  const before = level(i - 1);
  const along = (x - i * SECTION) / 130;
  const base = Math.abs(here - before) <= 32 && along < 1 ? before + (here - before) * smooth(along) : here;
  return base + mountainHeight(x);
}

// Height of the soil. Small changes of level are slopes, big ones are ledges.
export function terrain(x) {
  const f = feature(Math.floor(x / SECTION));
  if (f?.gaps.some((g) => within(g, x - f.centre))) return PIT;
  return land(x);
}

// Height of whatever can be stood on: the soil, or something lying on it.
export function surface(x) {
  const f = feature(Math.floor(x / SECTION));
  const b = f?.blocks.find((part) => within(part, x - f.centre));
  return b ? land(f.centre) + b.height : terrain(x);
}

// Underside of a low barrier above x, if there is one.
export function ceiling(x) {
  const f = feature(Math.floor(x / SECTION));
  if (!f?.low || !within(f.low, x - f.centre)) return Infinity;
  return land(f.centre) + CLEARANCE;
}
