// The javelin finisher, for a boss whose last wound was a javelin. He takes a javelin from
// the boss's own body (or from the case on his back), drives it into the neck, drops low and
// springs up under the chin, carrying the head off on its point, and holds it high. He keeps it,
// and hurls it, head and all, at the next enemies who come.
// All in seconds from the press. The arm, the path and the crouch are all here.
export const IMPALE = {
  time: 3.8, grab: 0.45, stab: 0.85, out: 1.15, crouch: 1.4, jump: 1.5, pierce: 1.57, down: 2.35, pose: 2.5,
  reach: 230, stand: 145, under: 105, height: 150,
};

// Throwing the trophy. lasts: seconds in the air. crowd: this many near him and he lets fly.
export const HURL = { time: 0.9, release: 0.42, lasts: 0.65, flight: 660, crowd: 2, near: 520 };
// how he carries it meanwhile: [shoulder, elbow, angle]
export const CARRY = [-88, -40, 14];

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ramp = (t, a, b) => smooth(part(t, a, b));

// How far up the spring has carried him.
export const riseOf = (t) => Math.sin(Math.PI * part(t, IMPALE.jump, IMPALE.down)) * IMPALE.height;

// How far from the boss he should be standing at time t.
export function distanceOf(t) {
  const { stand, under, jump, pierce, down } = IMPALE;
  if (t < jump) return stand;
  if (t < pierce) return lerp(stand, under, part(t, jump, pierce));
  return lerp(under, stand - 20, part(t, pierce, down));
}

export function stoopOf(t) {
  const { grab, stab, out, jump, down, pose } = IMPALE;
  if (t > grab && t < stab) return 0.25;
  if (t > out && t < jump) return 0.95; // gathering under him
  return t > down - 0.05 && t < pose ? 0.7 : 0;
}

// [shoulder, elbow, angle of the javelin] for his right arm, and how far he bends.
export function armOf(t, fromBody) {
  const { grab, stab, out, crouch, jump, pierce, pose, time } = IMPALE;
  const keys = [
    [0, -24, -50, 56],
    [grab, ...(fromBody ? [-78, -14, 100] : [-232, -58, 62])], // out of the boss, or over the shoulder
    [stab - 0.18, 24, -124, 90], [stab, -88, -2, 92], [out - 0.1, -88, -2, 92], // into the neck
    [crouch, 8, -96, 34], [jump, 4, -98, 30], [pierce, -52, -74, 28], // up under the chin
    [pierce + 0.35, -160, -16, 8], [pose, -168, -10, 4], [time - 0.5, -170, -8, 4], // the head held high
    [time, ...CARRY],
  ];
  const i = Math.max(1, keys.findIndex(([at]) => at >= t));
  const [a, b] = [keys[i - 1], keys[i]];
  const u = ramp(t, a[0], b[0]);
  const bend = (from, to, back, end) => ramp(t, from, to) * (1 - ramp(t, back, end));
  return {
    arm: [1, 2, 3].map((n) => lerp(a[n], b[n], u)),
    bend: 20 * bend(stab - 0.15, stab, out - 0.1, out) + 26 * bend(out, crouch, jump, pierce)
      - 14 * bend(pierce, pierce + 0.3, time - 0.5, time),
  };
}

export const heldAt = (t) => (t < IMPALE.grab ? "none" : t < IMPALE.pierce ? "javelin" : "trophy");

// His arm as he hurls it, and what is still in his hand.
export function hurlOf(t) {
  const keys = [[0, ...CARRY], [HURL.release - 0.14, -218, -52, -78], [HURL.release, -84, -6, 76], [HURL.release + 0.14, -46, -16, 108], [HURL.time, -6, -58, 58]];
  const i = Math.max(1, keys.findIndex(([at]) => at >= t));
  const [a, b] = [keys[i - 1], keys[i]];
  const u = ramp(t, a[0], b[0]);
  return {
    arm: [1, 2, 3].map((n) => lerp(a[n], b[n], u)),
    bend: -20 * ramp(t, 0, HURL.release - 0.14) * (1 - ramp(t, HURL.release - 0.1, HURL.release)) + 24 * ramp(t, HURL.release - 0.1, HURL.release + 0.1) * (1 - ramp(t, 0.6, HURL.time)),
    held: t < HURL.release ? "trophy" : t < HURL.time - 0.2 ? "none" : "sword",
  };
}
