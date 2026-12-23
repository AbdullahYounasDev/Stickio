// How the Spartan carries himself. The legs come from the shared gait (pose.js);
// here the arms take up sword and shield, strike, block and throw.
// Angles are in the world: 0 hangs down, negative reaches forwards, -180 is straight up.
import { hasItem } from "./controller";
import { EQUIPMENT } from "./equipment";
import { SWORD_LENGTH } from "./equipment/Sword";
import { TRIPS } from "./trips";

export const STANCE = 13; // his feet stand this much wider apart than a plain stick man's

const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const rad = (d) => (d * Math.PI) / 180;

// Values at moments (0..1) of an action: [time, shoulder, elbow, weapon angle]
const STRIKES = [
  // an overhead cut: lift high, hold a beat, then bring it down and through
  [[0.24, -184, -68, -58], [0.34, -192, -62, -68], [0.5, -98, -8, 92], [0.64, -40, -8, 140], [0.8, -30, -32, 134]],
  // a thrust: draw back to the hip, then drive the point straight out
  [[0.3, 30, -124, 88], [0.48, -86, -4, 91], [0.68, -84, -6, 92]],
];
const THROW = [[0.2, -196, -92, 40], [0.42, -238, -34, 82], [0.56, -124, -8, 92], [0.74, -48, -20, 120]];

function along(keys, t, rest) {
  const all = [[0, ...rest], ...keys, [1, ...rest]];
  const i = Math.max(1, all.findIndex(([at]) => at >= t));
  const [a, b] = [all[i - 1], all[i]];
  const u = smooth((t - a[0]) / (b[0] - a[0] || 1));
  return [1, 2, 3].map((n) => mix(a[n], b[n], u));
}

// Where a point on the blade is, measured from the pelvis, for one arm position.
function bladeAt([shoulder, elbow, angle], spine, reach) {
  const lean = rad(spine - 180);
  const bone = (deg, length) => [-Math.sin(rad(deg)) * length, Math.cos(rad(deg)) * length];
  const [ux, uy] = bone(shoulder, 42);
  const [fx, fy] = bone(shoulder + elbow, 44);
  return {
    x: Math.sin(lean) * 64 + ux + fx + Math.sin(rad(angle)) * reach,
    y: -Math.cos(lean) * 64 + uy + fy - Math.cos(rad(angle)) * reach,
  };
}

// man: the game's state. Returns the finished pose and what his hands are doing.
export function spartanPose(base, man) {
  const { walk, crouch, air, cycle, time } = man;
  const { run, action, javelins, block, trip, glow } = man.warrior;
  const has = (kind) => hasItem(man.warrior, kind);
  const breath = Math.sin(time * 2.2) * (1 - walk);
  const swing = Math.cos(cycle * Math.PI * 2);

  // Sword arm: low and ready at a march, pumping at a run.
  let sword = [mix(14 + 16 * swing * walk, -6 + 46 * swing, run * walk) + breath, mix(-58, -88, run * walk), mix(58, 34, run * walk) + 6 * swing * walk];
  // Shield arm: always forward, the elbow clear of his body.
  let shield = [mix(-46 - 6 * swing * walk, -40 - 16 * swing, run * walk) + breath, mix(-62, -76, run * walk)];

  sword = [mix(sword[0], 20, crouch), mix(sword[1], -92, crouch), mix(sword[2], 80, crouch)];
  sword = [mix(sword[0], -132, air), mix(sword[1], -46, air), mix(sword[2], -20, air)];
  shield = [mix(shield[0], -70, air), mix(shield[1], -54, air)];

  // Blocking: the shield comes up before him and the sword waits at his hip.
  shield = [mix(shield[0], -64, block), mix(shield[1], -46, block)];
  sword = [mix(sword[0], 42, block), mix(sword[1], -106, block), mix(sword[2], 98, block)];

  // Without the shield that arm swings free.
  if (!has("shield")) shield = [mix(12, 40 * -swing - 4, walk), mix(-18, -46, run)];

  let spine = base.spine;
  let weapon = "sword";
  let trail = null;
  if (action) {
    const t = Math.min(1, action.t / EQUIPMENT[action.name].time);
    if (action.name === "sword") {
      const keys = STRIKES[action.kind];
      const rest = sword;
      const lean = (at) => base.spine + 11 * Math.max(0, Math.sin(Math.PI * (at - 0.3) * 1.6)); // he lunges into it
      sword = along(keys, t, rest);
      spine = lean(t);
      shield = [mix(shield[0], -16, Math.sin(Math.PI * t) * 0.6 * (1 - block)), shield[1]]; // opens as he cuts
      if (t > 0.34 && t < 0.8) {
        const past = Array.from({ length: 7 }, (_, n) => Math.max(0.3, t - 0.16 * (1 - n / 6)));
        const points = (reach) => past.map((at) => bladeAt(along(keys, at, rest), lean(at), reach));
        trail = { tips: points(SWORD_LENGTH), middles: points(action.kind ? SWORD_LENGTH - 14 : 42), strength: Math.min(1, (0.8 - t) / 0.2) };
      }
    } else {
      // Sheathe, draw a javelin over the shoulder, throw, and take up the sword again.
      sword = along(THROW, t, sword);
      const push = Math.sin(Math.PI * t) * (1 - block);
      shield = [mix(shield[0], -84, push), mix(shield[1], -28, push)];
      weapon = t < 0.18 ? "none" : t < EQUIPMENT.javelin.release ? "javelin" : t < 0.8 ? "none" : "sword";
    }
  }

  if (trip) {
    const t = trip.t / TRIPS[trip.kind];
    if (trip.kind === "stumble") {
      // Pitches forward, arms flung about, and catches himself.
      const jolt = Math.sin(Math.PI * Math.min(1, t * 1.15));
      const flail = Math.sin(t * 22) * 30 * jolt;
      spine += 34 * jolt;
      sword = [mix(sword[0], -112 + flail, jolt), mix(sword[1], -30, jolt), sword[2]];
      shield = [mix(shield[0], -70 - flail, jolt), mix(shield[1], -36, jolt)];
    } else {
      // Down onto hands and knees, a breath, and up again.
      const down = smooth(Math.min(1, t / 0.16)) * (1 - smooth(Math.max(0, (t - 0.66) / 0.34)));
      spine = mix(spine, 180 + 86, down);
      sword = [mix(sword[0], -34, down), mix(sword[1], -46, down), mix(sword[2], 96, down)];
      shield = [mix(shield[0], -18, down), mix(shield[1], -52, down)];
    }
  }

  const pose = {
    ...base,
    spine,
    head: base.head - (spine - base.spine) * 0.4, // keeps his eyes up as he pitches over
    rightShoulder: sword[0] - spine, rightElbow: sword[1],
    leftShoulder: shield[0] - spine, leftElbow: shield[1],
  };
  // While a javelin is in his hand it is no longer in the case.
  if (weapon === "sword" && !has("sword")) [weapon, trail] = ["none", null];
  const worn = { sword: has("sword"), shield: has("shield"), helmet: has("helmet"), case: has("case") };
  return { pose, gear: { weapon, angle: sword[2], trail, block, worn, glow, javelins: weapon === "javelin" ? Math.max(0, javelins - 1) : javelins } };
}
