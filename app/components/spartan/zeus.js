// The finisher only the Axe of Zeus has. He is gone in a flash, comes down from the sky,
// drives the axe into the kneeling Warlord and leans on it face to face, and one last
// bolt ends it. Times in seconds from the press; rules and measures only.
export const ZEUS = {
  time: 4.1,
  vanish: 0.08, // he is gone
  look: 0.35, // the Warlord slowly raises his head
  sky: 1.2, // and there he is, high above
  hurl: 1.55, // the axe leaves his hand
  hit: 1.75, // and is in the Warlord's chest
  lands: 2.05,
  push: 2.3, // his hand on it, driving it in: face to face until...
  bolt: 3.05, // the last bolt
  falls: 3.15,
  pull: 3.5, // the axe comes out
  stand: 92, // how far from the Warlord he comes down
  high: 560,
};

const ramp = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));

// Not to be seen: between the flash and his coming.
export const unseen = (t) => t >= ZEUS.vanish && t < ZEUS.sky;

// How high above the ground he is.
export const heightOf = (t) => (t < ZEUS.sky || t >= ZEUS.lands ? 0 : ZEUS.high * (1 - ramp(t, ZEUS.sky, ZEUS.lands) ** 1.6));

// How low he gets.
export const stoopZeus = (t) => (t < ZEUS.lands ? 0 : t < ZEUS.push ? 0.9 : t < ZEUS.pull ? 0.55 : 0.55 * (1 - ramp(t, ZEUS.pull + 0.2, ZEUS.time)));

// How far the axe is driven in: it bites, and then he leans on it.
export const depthOf = (t) => 12 * ramp(t, ZEUS.push, ZEUS.bolt - 0.1) - 30 * ramp(t, ZEUS.pull, ZEUS.pull + 0.25);

// Is the axe standing in the Warlord (and not in his hand)?
export const axeInFoe = (t) => t >= ZEUS.hit && t < ZEUS.pull + 0.12;

// [time, shoulder, elbow, angle of the axe, lean]
const KEYS = [
  [0, -24, -50, 56, 0], [ZEUS.sky, -176, -40, -40, -8], [ZEUS.hurl - 0.08, -200, -40, -70, -20], [ZEUS.hurl + 0.08, -72, -6, 100, 24],
  [ZEUS.lands, -40, -30, 120, 30], [ZEUS.push, -82, -22, 108, 14], [ZEUS.bolt - 0.1, -92, -4, 110, 26], [ZEUS.falls + 0.1, -88, -10, 108, 20],
  [ZEUS.pull, -60, -60, 90, 2], [ZEUS.pull + 0.25, -170, -12, 4, -12], [ZEUS.time, -14, -58, 56, 0],
];

export function zeusPose(t) {
  const i = Math.max(1, KEYS.findIndex(([at]) => at >= t));
  const [a, b] = t >= ZEUS.time ? [KEYS.at(-1), KEYS.at(-1)] : [KEYS[i - 1], KEYS[i]];
  const u = ramp(t, a[0], b[0]);
  const s = u * u * (3 - 2 * u);
  const [shoulder, elbow, angle, lean] = [1, 2, 3, 4].map((n) => a[n] + (b[n] - a[n]) * s);
  return { arm: [shoulder, elbow, angle], lean, held: t < ZEUS.hurl || t >= ZEUS.pull + 0.12 };
}
