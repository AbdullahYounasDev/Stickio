// How the Warlord moves: a heavy man who puts his whole body behind the axe. A pose is
// [axe arm, elbow, axe angle, free arm, elbow, lean, near hip, near knee, far hip, far knee]
// (arm angles hang at 0 and reach forward negative; so do the hips, and knees bend positive).
import { blend, ease, track } from "./tween";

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

// One leg through a stride. p: 0 as the heel strikes in front, on round to the next.
function leg(p, run) {
  const reach = run ? 34 : 22;
  const stance = 0.58;
  p = ((p % 1) + 1) % 1;
  if (p < stance) {
    // on the ground: it passes under him, giving at the knee as it takes his weight
    const u = p / stance;
    return [-reach + 2 * reach * u, (run ? 14 : 8) + (run ? 26 : 14) * Math.sin(Math.PI * Math.min(1, u * 1.4))];
  }
  // off it: the heel folds up and the foot swings through
  const u = (p - stance) / (1 - stance);
  return [reach - 2 * reach * ease(u), (run ? 14 : 8) + (run ? 86 : 48) * Math.sin(Math.PI * u)];
}

// The ground one whole stride covers, in the leg's own units.
export const strideOf = (run) => (2 * 110 * Math.sin(((run ? 34 : 22) * Math.PI) / 180)) / 0.58;

// The pose the Warlord is making for. He eases into it (see easeChampion), so nothing snaps.
function target(foe) {
  const { state, t, attack } = foe;
  const time = foe.age ?? 0;
  if (state === "windup") return track(WINDUPS[attack] ?? CLEAVE, t / (foe.combo ? 0.26 : TELL[attack] ?? 0.55));
  if (state === "leap" || state === "entrance") return track(SOAR, state === "leap" ? t : 0.45);
  if (state === "whirl") return SPIN;
  if (state === "strike") return track(CHOP, t);
  if (state === "recover") {
    // drags the axe up out of the earth, and settles
    const heave = [-22, -40, 120, 26, -50, 22, -52, 68, 34, 30];
    const u = t / (foe.power.recover * 0.9);
    return u < 0.5 ? blend(CHOP.at(-1).slice(1), heave, u * 2) : blend(heave, GUARD, u * 2 - 1);
  }
  if (state === "block") return BLOCK;
  if (state === "stunned") {
    const pose = [...DAZED];
    pose[5] += Math.sin(t * 6) * 6;
    return pose;
  }
  if (state === "taunt") {
    const pose = t < foe.lasts - 0.25 ? [...ROAR] : [...GUARD];
    pose[5] += Math.sin(t * 24) * 2; // shaking with it
    return pose;
  }
  if (foe.walk) {
    const run = state === "charge" || foe.rushing;
    const swing = Math.cos(foe.cycle * Math.PI * 2);
    const legs = [...leg(foe.cycle, run), ...leg(foe.cycle + 0.5, run)];
    if (state === "charge") return [-30, -40, 92, 46, -40, 46, ...legs];
    // running you down: shoulders forward, free arm pumping, axe trailing low
    if (run) return [26 + 10 * swing, -30, -112 - 8 * swing, -6 - 50 * swing, -70, 22, ...legs];
    return [GUARD[0] + 5 * swing, GUARD[1], GUARD[2] + 4 * swing, GUARD[3] - 16 * swing, GUARD[4], 9, ...legs];
  }
  // never still: breathing, the axe head bobbing with it
  const breath = Math.sin(time * 3 + foe.seed);
  const pose = [...GUARD];
  pose[0] += breath * 3;
  pose[2] += breath * 5;
  pose[3] -= breath * 6;
  pose[5] += breath * 1.5;
  pose[7] += (breath + 1) * 3;
  pose[9] += (breath + 1) * 3;
  return pose;
}

// Called as the battle moves on: brings how he is nearer to how he means to be.
export function easeChampion(foe, dt) {
  foe.age = (foe.age ?? 0) + dt;
  const to = target(foe);
  const rate = foe.state === "strike" ? 34 : foe.walk ? 22 : foe.state === "block" ? 26 : 13;
  const k = 1 - Math.exp(-rate * dt);
  foe.shown = foe.shown ? foe.shown.map((v, n) => v + (to[n] - v) * k) : to;
}

export const championMotion = (foe) => ({ pose: foe.shown ?? target(foe), planted: true });
