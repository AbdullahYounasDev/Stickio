// How the Warlord moves: a heavy man who puts his whole body behind the axe. A pose is
// [axe arm, elbow, axe angle, free arm, elbow, lean, near hip, near knee, far hip, far knee]
// (arm angles hang at 0 and reach forward negative; so do the hips, and knees bend positive).
import { blend, track } from "./tween";

const GUARD = [-44, -52, 22, 12, -40, 5, -36, 46, 20, 10]; // wide and low, axe on his shoulder
const BLOCK = [-88, -74, 6, -70, -62, -8, -42, 54, 32, 34];
const DAZED = [-8, -16, 150, 14, -10, 26, -14, 44, 20, 50];
const ROAR = [-176, -12, -8, -52, -112, -16, -38, 36, 34, 30];

// each move: [moment, ...pose]. Wind-ups are measured 0..1, blows in seconds.
const CLEAVE = [
  [0, ...GUARD],
  [0.45, -124, -92, -66, -64, -40, -8, -14, 30, 30, 36], // weight rocks back
  [0.85, -198, -54, -72, -98, -22, -20, -40, 34, 32, 36], // hips turned, free arm out for balance
  [1, -204, -50, -74, -102, -20, -22, -44, 36, 34, 38],
];
const CHOP = [
  [0, -204, -50, -74, -102, -20, -22, -44, 36, 34, 38],
  [0.09, -104, -12, 78, -36, -44, 14, -58, 62, 34, 14], // stepping into it
  [0.17, -40, -8, 142, 34, -52, 36, -66, 84, 44, 16], // doubled over the blow
  [0.34, -36, -12, 146, 34, -48, 33, -64, 80, 42, 18],
];
const RAISE = [ // the crushing blow: both hands, up on his toes
  [0, ...GUARD],
  [0.35, -100, -70, -30, -96, -60, 8, -46, 80, 14, 62],
  [0.8, -214, -38, -86, -196, -48, -24, -16, 12, 24, 20],
  [1, -222, -34, -92, -204, -46, -28, -12, 8, 28, 22],
];
const GATHER = [ // before a jump: coiled right down
  [0, ...GUARD],
  [1, -18, -58, 148, 34, -64, 32, -76, 118, -4, 92],
];
const SOAR = [
  [0, -150, -60, -40, -110, -40, -4, -70, 96, -10, 70],
  [0.45, -212, -44, -80, -160, -36, -20, -88, 112, -24, 92], // knees drawn up, axe far behind
  [0.8, -206, -46, -74, -140, -36, -8, -74, 60, 6, 66], // legs reaching for the ground
];
const STAMP = [ // the blow that breaks the ground
  [0, ...GUARD],
  [0.6, -168, -60, -40, -80, -50, -14, -88, 104, 24, 24], // knee up
  [1, -178, -56, -44, -86, -48, -18, -96, 112, 26, 22],
];

const LOWER = [ // before the charge: horns down, one foot scraping the earth
  [0, ...GUARD],
  [0.3, -16, -64, 96, 40, -30, 34, -52, 70, 22, 44],
  [0.55, -12, -60, 100, 48, -28, 40, -4, 36, 22, 44],
  [0.8, -10, -58, 102, 52, -28, 44, -56, 74, 24, 46],
  [1, -8, -56, 104, 56, -26, 48, -46, 62, 34, 40],
];
const COIL = [ // before the whirl: wound back like a spring
  [0, ...GUARD],
  [0.7, 62, -34, -100, -84, -50, -12, -44, 58, 30, 40],
  [1, 70, -30, -96, -90, -46, -16, -48, 64, 34, 44],
];
const SPIN = [-94, -6, 88, 82, -14, 10, -40, 50, 34, 30]; // axe and free arm flung wide

const TELL = { cleave: 0.55, crush: 0.94, wave: 0.75, leap: 0.5, charge: 0.7, whirl: 0.6 };
const WINDUPS = { cleave: CLEAVE, crush: RAISE, leap: GATHER, wave: STAMP, charge: LOWER, whirl: COIL };

// Returns the pose, and whether the legs stand as it says or are left to run.
export function championMotion(foe, time) {
  const { state, t, attack } = foe;
  if (state === "windup") return { pose: track(WINDUPS[attack] ?? CLEAVE, t / (foe.combo ? 0.26 : TELL[attack] ?? 0.55)), planted: true };
  if (state === "leap" || state === "entrance") return { pose: track(SOAR, state === "leap" ? t : 0.45), planted: true };
  if (state === "whirl") return { pose: SPIN, planted: true };
  if (state === "charge") {
    const jolt = Math.cos(foe.cycle * Math.PI * 4) * 4;
    return { pose: [-30, -40, 92, 46, -40, 46 + jolt, ...GUARD.slice(6)], planted: false };
  }
  if (state === "strike") return { pose: track(CHOP, t), planted: true };
  if (state === "recover") {
    // drags the axe up out of the earth, and settles
    const heave = [-22, -40, 120, 26, -50, 22, -52, 68, 34, 30];
    const u = t / (foe.power.recover * 0.9);
    return { pose: u < 0.5 ? blend(CHOP.at(-1).slice(1), heave, u * 2) : blend(heave, GUARD, u * 2 - 1), planted: true };
  }
  if (state === "block") return { pose: blend(GUARD, BLOCK, t / 0.08), planted: true };
  if (state === "stunned") {
    const pose = blend(BLOCK, DAZED, t / 0.25);
    pose[5] += Math.sin(t * 7) * 6;
    return { pose, planted: true };
  }
  if (state === "taunt") {
    const up = Math.min(1, t / 0.25, Math.max(0, (foe.lasts - t) / 0.25));
    const pose = blend(GUARD, ROAR, up);
    pose[5] += Math.sin(t * 30) * 3 * up; // shaking with it
    return { pose, planted: true };
  }
  if (foe.walk && !foe.rushing) return { pose: GUARD, planted: false }; // pacing in
  if (foe.walk) {
    // running you down: shoulders forward, free arm pumping, axe swaying on his back
    const swing = Math.cos(foe.cycle * Math.PI * 2);
    return { pose: [26 + 10 * swing, -30, -112 - 8 * swing, -6 - 54 * swing, -70, 22, ...GUARD.slice(6)], planted: false };
  }
  // never still: shifting his weight from foot to foot, rolling his shoulders
  const sway = Math.sin(time * 4.2 + foe.seed), bounce = Math.abs(Math.sin(time * 4.2 + foe.seed));
  const pose = [...GUARD];
  pose[0] += sway * 5;
  pose[2] += sway * 7;
  pose[3] -= sway * 9;
  pose[5] += sway * 3;
  pose[6] += sway * 7;
  pose[7] += bounce * 12;
  pose[8] += sway * 7;
  pose[9] += bounce * 10;
  return { pose, planted: true };
}
