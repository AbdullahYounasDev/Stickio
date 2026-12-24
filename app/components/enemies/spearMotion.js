// How the spearman moves. A pose is
// [spear arm, elbow, spear angle, shield arm, elbow, lean, near hip, near knee, far hip, far knee]
// (arm angles hang at 0 and reach forward negative; so do the hips, and knees bend positive).
import { TELL } from "./spear";
import { blend, track } from "./tween";

const GUARD = [-12, -66, 52, -54, -36, 3, -30, 40, 16, 20]; // half turned, weight low, point up at your face
const BLOCK = [-4, -84, 42, -88, -52, -9, -38, 50, 30, 30]; // braced behind the shield
const DAZED = [-10, -18, 140, 14, -8, 24, -12, 40, 18, 46]; // guard broken: the point in the dirt

// each move: [moment, ...pose]
const THRUST = [
  [0, ...GUARD],
  [0.7, 40, -108, 87, -68, -30, -11, -22, 38, 22, 30], // weight back, spear drawn past the hip
  [1, 46, -112, 87, -70, -28, -13, -20, 40, 24, 32],
];
const LUNGE = [
  [0, 46, -112, 87, -70, -28, -13, -20, 40, 24, 32],
  [0.07, -84, -5, 91, -8, -68, 24, -52, 58, 34, 8], // the whole body goes in behind the point
  [0.18, -86, -2, 93, -2, -70, 27, -54, 60, 36, 6],
];
const THROW = [
  [0, ...GUARD],
  [0.22, -150, -92, 82, -68, -24, -8, -8, 26, 20, 30], // the spear comes up to the shoulder
  [0.48, -268, -6, 87, -98, -4, -24, -44, 30, 22, 30], // wound right back, shield arm pointing at you
  [0.65, -274, -4, 86, -100, -2, -28, -46, 32, 24, 30],
];
const HURL = [
  [0, -274, -4, 86, -100, -2, -28, -46, 32, 24, 30],
  [0.08, -124, -8, 86, -52, -40, 12, -44, 44, 24, 20], // over the shoulder and away
  [0.2, -28, -10, 120, -54, -48, 34, -40, 52, 2, 74], // arm follows through, back foot kicks up
  [0.3, -16, -18, 120, -54, -46, 30, -38, 50, 0, 66],
];
const WIND = [ // before the charge: down like a sprinter, one foot pawing back
  [0, ...GUARD],
  [0.25, -4, -86, 90, -72, -24, 20, -48, 74, 26, 46],
  [0.4, 0, -90, 91, -74, -22, 23, -42, 66, 34, 30],
  [0.55, -6, -86, 93, -76, -22, 27, -48, 76, 28, 46],
];
const COIL = [
  [0, ...GUARD],
  [0.3, 44, -66, 128, -62, -40, 2, -54, 96, 10, 78],
  [0.5, 52, -72, 142, -66, -38, -4, -58, 100, 10, 82], // turned away, the spear far back and low
];
const SWEEP = [
  [0, 52, -72, 142, -66, -38, -4, -58, 100, 10, 82],
  [0.1, -22, -12, 126, -20, -58, 30, -68, 84, 32, 48], // round at the ankles
  [0.22, -44, -10, 118, -24, -52, 38, -66, 80, 34, 44],
  [0.35, -46, -12, 117, -26, -50, 34, -62, 78, 30, 44],
];

const TELLING = { thrust: [THRUST, 1], charge: [WIND, TELL.charge], throw: [THROW, TELL.throw], sweep: [COIL, TELL.sweep] };
const ENDING = { thrust: LUNGE, charge: WIND, throw: HURL, sweep: SWEEP };

// Returns the pose, and whether the legs are planted as it says or left to walk and run.
export function spearMotion(foe, time) {
  const { state, t } = foe;
  if (state === "windup") {
    const [keys, lasts] = TELLING[foe.attack] ?? TELLING.thrust;
    return { pose: track(keys, keys === THRUST ? t / foe.power.windup : t), planted: true };
  }
  if (state === "strike") return { pose: track(LUNGE, t), planted: true };
  if (state === "hurl") return { pose: track(HURL, t), planted: true };
  if (state === "sweep") return { pose: track(SWEEP, t), planted: true };
  if (state === "recover") {
    // draws back to guard from wherever the blow ended
    const from = foe.attack === "charge" ? GUARD : (ENDING[foe.attack] ?? LUNGE).at(-1).slice(1);
    return { pose: blend(from, GUARD, t / (foe.power.recover * 0.85)), planted: true };
  }
  if (state === "block") return { pose: blend(GUARD, BLOCK, t / 0.07), planted: true };
  if (state === "stunned") {
    const sway = Math.sin(t * 7) * 6;
    const pose = blend(BLOCK, DAZED, t / 0.25);
    pose[5] += sway;
    return { pose, planted: true };
  }
  if (state === "charge") {
    // the spear held level and still; the arms barely pump as they run
    const pump = Math.sin(foe.cycle * Math.PI * 4);
    return { pose: [-10 + 5 * pump, -84, 92 + 1.5 * pump, -76 - 3 * pump, -20, 20, ...GUARD.slice(6)], planted: false };
  }
  if (foe.walk) {
    const step = Math.sin(foe.cycle * Math.PI * 4);
    return { pose: [-14 + 4 * step, -62, 46 + 3 * step, -50, -40, 4, ...GUARD.slice(6)], planted: false };
  }
  // waiting: breathing, the point never quite still
  const breath = Math.sin(time * 3 + foe.seed);
  const pose = [...GUARD];
  pose[0] += breath * 2;
  pose[2] += breath * 2.5;
  pose[7] += breath * 2;
  return { pose, planted: true };
}
