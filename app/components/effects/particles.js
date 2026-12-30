// The effects in the world: sparks, rings, sword arcs, lightning, fire and flashes.
// This only moves them; draw.js paints them and director.js decides when they happen.
// Positions are in the world (y grows upwards).

const between = (a, b) => a + Math.random() * (b - a);

export const createFx = (low = false) => ({
  low, // fewer particles and a coarser picture, for phones and slow machines
  parts: [], rings: [], arcs: [], bolts: [], pillars: [], cracks: [], crosses: [],
  flash: 0, flashColor: "#fff", dark: 0, darkLasts: 1, title: null, freeze: 0,
  clock: 0, flashed: [], calm: false, // calm: "Less flashing" is on
});

const most = (fx) => (fx.low ? 110 : 420);
export const amount = (fx, count) => Math.max(1, Math.round(count * (fx.low ? 0.35 : 0.65)));

// A spray of sparks or embers. angle: which way (radians, 0 = forwards, up = +); fan: how wide.
export function burst(fx, x, y, { count, color, speed = 300, size = 4, life = 0.45, gravity = 500, angle = 0, fan = Math.PI * 2, streak = true }) {
  const n = Math.min(amount(fx, count), most(fx) - fx.parts.length);
  for (let i = 0; i < n; i++) {
    const a = angle + between(-fan / 2, fan / 2);
    const v = between(0.35, 1) * speed;
    fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * between(0.6, 1.3), size: size * between(0.6, 1.4), color, gravity, streak });
  }
}

export function mote(fx, part) {
  if (fx.parts.length < most(fx)) fx.parts.push({ vx: 0, vy: 0, t: 0, gravity: 0, streak: false, ...part });
}

export const ring = (fx, x, y, { radius, color, life = 0.4, flat = 1, width = 8, delay = 0 }) => fx.rings.push({ x, y, radius, color, life, flat, width, t: -delay });
// The sweep of a blade: a crescent from one angle to another around (x, y).
export const arc = (fx, x, y, { dir, radius, color, from, to, width, life = 0.22 }) => fx.arcs.push({ x, y, dir, radius, color, from, to, width, life, t: 0 });
export const bolt = (fx, from, to, { color, life = 0.18, width = 3, delay = 0 }) => fx.bolts.push({ from, to, color, life, width, t: -delay, seed: Math.random() * 1000 });
export const pillar = (fx, x, y, { height, color, delay, life = 0.5 }) => fx.pillars.push({ x, y, height, color, life, t: -delay });
// Two great cuts of light, one over the other.
export const cross = (fx, x, y, { size, color, life = 0.3 }) => fx.crosses.push({ x, y, size, color, life, t: 0 });
// Flashing light can do people with epilepsy real harm: the whole screen never flashes
// more than three times in any second, whatever asks for it, and not at all if he chose so.
export const FLASHES = 3;
export const flash = (fx, strength, color = "#fff") => {
  if (fx.calm || strength <= fx.flash) return;
  // every time the screen is made brighter counts as one of the three
  fx.flashed = fx.flashed.filter((at) => fx.clock - at < 1.05);
  if (fx.flashed.length >= FLASHES) return;
  fx.flashed.push(fx.clock);
  [fx.flash, fx.flashColor] = [strength, color];
};
export const shout = (fx, text, color) => (fx.title = { text, color, t: 0 });

const age = (list, dt) => list.filter((item) => (item.t += dt) < item.life);

export function updateFx(fx, dt) {
  fx.clock += dt;
  fx.parts = age(fx.parts, dt);
  for (const p of fx.parts) {
    p.vy -= p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  fx.rings = age(fx.rings, dt);
  fx.arcs = age(fx.arcs, dt);
  fx.bolts = age(fx.bolts, dt);
  fx.pillars = age(fx.pillars, dt);
  fx.cracks = age(fx.cracks, dt);
  fx.crosses = age(fx.crosses, dt);
  fx.flash = Math.max(0, fx.flash - dt * 4);
  fx.dark = Math.max(0, fx.dark - dt);
  if (fx.title && (fx.title.t += dt) > 1.3) fx.title = null;
}

export const busy = (fx) =>
  fx.parts.length + fx.rings.length + fx.arcs.length + fx.bolts.length + fx.pillars.length + fx.cracks.length + fx.crosses.length > 0 || fx.flash > 0 || fx.dark > 0 || Boolean(fx.title);
