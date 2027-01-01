// How he swings the Axe of Zeus: wide, fast, and in both hands. Only the picture is here: how
// long a stroke takes, when it lands and whom it reaches are in combos.js and battle.js.
//
// A pose of the axe: the near hand from his shoulders (x towards the front, y down), the angle
// of the haft (as in moves.js) and how much of its length is seen (less, as it comes round
// towards us). The far hand is GRIP further along the haft.
import { solveLeg } from "../pose";
import { SWORD } from "./combos";
import { GRIP } from "./zeus";

export const AXE_MOVES = ["hew", "rive", "sunder", "reave", "smite"];
export const SETTLE = { hold: 0.16, time: 0.3 }; // after a stroke: both hands stay this long, then home

const mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

// A hand or foot from the arm's or leg's angles, and the arm's angles from the hand.
export const handAt = (shoulder, elbow) => [-Math.sin(rad(shoulder)) * 42 - Math.sin(rad(shoulder + elbow)) * 44, Math.cos(rad(shoulder)) * 42 + Math.cos(rad(shoulder + elbow)) * 44];
export function armTo([x, y]) {
  const d = Math.max(8, Math.min(85.99, Math.hypot(x, y)));
  const elbow = -Math.acos(Math.max(-1, Math.min(1, (d * d - 42 * 42 - 44 * 44) / (2 * 42 * 44))));
  return [deg(Math.atan2(-x, y) - Math.atan2(44 * Math.sin(elbow), 42 + 44 * Math.cos(elbow))), deg(elbow)];
}
export const along = ({ angle, len }) => [Math.sin(rad(angle)) * len, -Math.cos(rad(angle)) * len];

// Where each stroke leaves the axe: the next one starts from here.
const END = {
  hew: { near: [42, 26], angle: 104, len: 1, lean: 8 },
  rive: { near: [42, 24], angle: 100, len: 1, lean: 6 },
  sunder: { near: [40, 40], angle: 134, len: 1, lean: 12 },
  reave: { near: [44, 26], angle: 98, len: 1, lean: 8 },
  smite: { near: [40, 36], angle: 128, len: 1, lean: 10 },
};

// A level sweep, seen from a little above. at: 180 is behind him, 0 in front.
function level(at, [cx, cy], rx, ry) {
  const c = Math.cos(rad(at)), s = Math.sin(rad(at));
  const vx = c, vy = 0.3 * s;
  return { near: [cx + rx * c, cy + ry * s], angle: deg(Math.atan2(vx, -vy)), len: Math.hypot(vx, vy) };
}

// [moment, x, y, angle, len, lean]
function read(keys, t) {
  const i = Math.max(1, keys.findIndex(([at]) => at >= t));
  const [a, b] = [keys[i - 1], keys[i]];
  const u = ramp(t, a[0], b[0]);
  const v = (n) => mix(a[n], b[n], u);
  return { near: [v(1), v(2)], angle: v(3), len: v(4), lean: v(5) };
}
const key = (t, { near, angle, len, lean }, own = lean) => [t, near[0], near[1], angle, len, own];

// The stroke at one moment. t: 0..1. from: the pose it starts in.
export function strokeAt(move, t, from) {
  const end = END[move];
  if (move === "hew") {
    // drawn back over his shoulder, then level through, his whole body turning with it
    const back = level(180, [10, 16], 36, 8), front = level(0, [10, 16], 36, 8);
    if (t < 0.32) return read([key(0, from), key(0.14, { near: [14, -20], angle: -12, len: 1, lean: -6 }), key(0.23, { near: [-14, -16], angle: -62, len: 1, lean: -10 }), key(0.32, back, -14)], t);
    if (t < 0.56) return { ...level(180 * (1 - ramp(t, 0.32, 0.56)), [10, 16], 36, 8), lean: mix(-14, 20, ramp(t, 0.36, 0.56)) };
    return read([key(0.56, front, 20), key(0.76, { near: [48, 24], angle: 100, len: 1 }, 16), key(1, end)], t);
  }
  if (move === "rive") {
    // right round, arms stretched
    const start = level(0, [14, 16], 46, 8);
    if (t < 0.16) return read([key(0, from), key(0.16, start, 4)], t);
    if (t < 0.8) {
      const round = level(360 * ramp(t, 0.16, 0.8), [14, 16], 46, 8);
      // (his body is mirrored as he turns his back, so in his own frame the axe stays before him)
      const front = [14 + Math.abs(round.near[0] - 14), round.near[1]];
      return { near: front, angle: round.angle < 0 ? -round.angle : round.angle, len: round.len, lean: 4 };
    }
    return read([key(0.8, start, 4), key(1, end)], t);
  }
  if (move === "sunder") {
    // high over his head as he leaves the ground, and down with all of him
    return read([
      key(0, from), key(0.2, { near: [6, -58], angle: -30, len: 1 }, -10), key(0.4, { near: [-4, -66], angle: -62, len: 1 }, -20),
      key(0.5, { near: [52, 2], angle: 86, len: 1 }, 22), key(0.58, { near: [46, 40], angle: 134, len: 1 }, 40), key(0.82, { near: [46, 40], angle: 134, len: 1 }, 38), key(1, end),
    ], t);
  }
  if (move === "reave") {
    // low, the axe stretched out before him
    return read([key(0, from), key(0.14, { near: [20, 4], angle: 40, len: 1 }, 20), key(0.24, { near: [60, 16], angle: 96, len: 1 }, 30), key(0.8, { near: [60, 18], angle: 98, len: 1 }, 28), key(1, end)], t);
  }
  // smite: once round in the air, then down with the axe in front
  return read([
    key(0, from), key(0.14, { near: [26, -12], angle: 24, len: 1 }, 10), key(0.3, { near: [52, 22], angle: 116, len: 1 }, 36),
    key(0.84, { near: [48, 34], angle: 134, len: 1 }, 34), key(1, end),
  ], t);
}

// What the rest of him does: off the ground, down on a knee, turning.
function body(move, t, down) { // down: the moment he landed, if he has
  if (move === "hew") {
    const coil = ramp(t, 0.08, 0.3) * (1 - ramp(t, 0.34, 0.52));
    return { spin: 1 - 0.42 * coil, low: 14 * ramp(t, 0.3, 0.52) * (1 - ramp(t, 0.8, 1)), hop: 0, roll: 0 };
  }
  if (move === "rive") {
    const turning = t > 0.16 && t < 0.8;
    return { spin: turning ? Math.cos(2 * Math.PI * ramp(t, 0.16, 0.8)) : 1, low: 12 * ramp(t, 0.05, 0.2) * (1 - ramp(t, 0.8, 1)), hop: 0, roll: 0 };
  }
  if (move === "sunder") {
    const u = Math.max(0, Math.min(1, (t - 0.08) / 0.48));
    return { spin: 1, hop: Math.sin(Math.PI * u) * 54, low: 28 * ramp(t, 0.5, 0.58) * (1 - ramp(t, 0.82, 1)), roll: 0 };
  }
  if (move === "reave") return { spin: 1, hop: 0, low: 46 * ramp(t, 0.04, 0.2) * (1 - ramp(t, 0.82, 1)), kneel: true, roll: 0 };
  const turning = t < 0.3 ? 360 * ramp(t, 0.02, 0.3) : 0;
  return { spin: 1, hop: 0, low: down === undefined ? 0 : 30 * ramp(t, down, down + 0.1) * (1 - ramp(t, 0.82, 1)), roll: turning, tuck: ramp(t, 0.02, 0.12) * (1 - ramp(t, 0.24, 0.34)) };
}

// The legs for that: base is how he would stand, height the height of his hips.
export function legsOf(base, height, { hop, low, kneel, tuck = 0 }) {
  const air = Math.max(hop / 54, tuck);
  if (air <= 0 && low <= 0) return {};
  const legs = {};
  for (const [side, front] of [["right", true], ["left", false]]) {
    const h = base[`${side}Hip`], k = base[`${side}Knee`];
    let hip = h, knee = k;
    if (low > 0) {
      const w = Math.min(1, low / (kneel ? 46 : 28));
      if (kneel && !front) [hip, knee] = [mix(h, 4, w), mix(k, 86, w)]; // the knee on the ground
      else {
        const x = -Math.sin(rad(h)) * 56 - Math.sin(rad(h + k)) * 54;
        const y = Math.cos(rad(h)) * 56 + Math.cos(rad(h + k)) * 54;
        const solved = solveLeg(mix(x, front ? 48 : -44, w), Math.min(y, height) - low);
        [hip, knee] = [solved.hip, solved.knee];
      }
    }
    if (air > 0) [hip, knee] = [mix(hip, front ? -62 : 14, air), mix(knee, front ? 92 : 78, air)];
    Object.assign(legs, { [`${side}Hip`]: hip, [`${side}Knee`]: knee, [`${side}Ankle`]: -90 - hip - knee });
  }
  return legs;
}

// Everything about him with the axe at one moment, or nothing if this is not its business.
// rest: how he would carry it, [shoulder, elbow, angle]; off: his other arm, [shoulder, elbow].
// lean: how far he already leans.
export function axeFigure(warrior, rest, off) {
  const { action, since = 9, last } = warrior;
  const stroke = action?.name === "sword" && AXE_MOVES.includes(action.move);
  const settling = !action && AXE_MOVES.includes(last) && since < SETTLE.time;
  if (!stroke && !settling) return null;
  const home = { near: handAt(rest[0], rest[1]), angle: rest[2], len: 1, lean: 0 };
  // where the last stroke has got to, on its way home
  const resting = (move, gone) => {
    const u = ramp(gone, SETTLE.hold, SETTLE.time);
    const end = END[move];
    return { near: [mix(end.near[0], home.near[0], u), mix(end.near[1], home.near[1], u)], angle: mix(end.angle, home.angle, u), len: 1, lean: mix(end.lean, 0, ramp(gone, 0, SETTLE.time)), two: 1 - u };
  };
  let axe, extra = { spin: 1, hop: 0, low: 0, roll: 0 }, two;
  if (stroke) {
    const t = Math.min(1, action.t / SWORD[action.move].time);
    const from = action.from && AXE_MOVES.includes(action.from.move) ? resting(action.from.move, action.from.since) : { ...home, two: 0 };
    axe = strokeAt(action.move, t, from);
    two = mix(from.two, 1, ramp(t, 0, 0.12));
    extra = body(action.move, t, action.down === undefined ? undefined : action.down / SWORD[action.move].time);
  } else {
    axe = resting(last, since);
    two = axe.two;
  }
  const haft = along(axe);
  const far = [axe.near[0] + haft[0] * GRIP, axe.near[1] + haft[1] * GRIP];
  const free = handAt(off[0], off[1]);
  return { ...axe, ...extra, two, far: [mix(free[0], far[0], two), mix(free[1], far[1], two)] };
}

// The wake of its head through the stroke: the last few places it was.
export function wakeOf(warrior, rest, off, spine, length) {
  const { action } = warrior;
  const move = SWORD[action.move];
  const t = Math.min(1, action.t / move.time);
  if (t < move.at - 0.06 || t > 0.86) return null;
  const past = Array.from({ length: 8 }, (_, n) => Math.max(move.at - 0.12, t - 0.16 * (1 - n / 7)));
  const spots = past.map((at) => axeFigure({ ...warrior, action: { ...action, t: at * move.time } }, rest, off));
  const points = (reach) => spots.map((s) => {
    const lean = rad(spine - 180 + s.lean);
    const haft = along(s);
    return { x: Math.sin(lean) * 64 + s.near[0] + haft[0] * reach, y: -Math.cos(lean) * 64 + s.near[1] + haft[1] * reach };
  });
  return { tips: points(length), middles: points(52), strength: Math.min(1, (0.86 - t) / 0.2), color: "#8fd8ff" };
}
