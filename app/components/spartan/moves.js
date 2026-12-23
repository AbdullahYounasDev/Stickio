// How the Spartan carries himself. The legs come from the shared gait (pose.js);
// here the arms take up sword and shield, strike and throw.
// Angles are in the world: 0 hangs down, negative reaches forwards, -180 is straight up.
import { EQUIPMENT } from "./equipment";

const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// Values at moments (0..1) of an action: [time, shoulder, elbow, weapon angle]
const STRIKE = [[0.28, -172, -62, -50], [0.5, -104, -8, 88], [0.68, -44, -12, 138]];
const THROW = [[0.2, -196, -92, 40], [0.42, -238, -34, 82], [0.56, -124, -8, 92], [0.74, -48, -20, 120]];

function along(keys, t, rest) {
  const all = [[0, ...rest], ...keys, [1, ...rest]];
  const i = Math.max(1, all.findIndex(([at]) => at >= t));
  const [a, b] = [all[i - 1], all[i]];
  const u = smooth((t - a[0]) / (b[0] - a[0] || 1));
  return [1, 2, 3].map((n) => mix(a[n], b[n], u));
}

// man: the game's state. Returns the finished pose and what his hands are doing.
export function spartanPose(base, man) {
  const { walk, crouch, air, cycle, time } = man;
  const { run, action, javelins } = man.warrior;
  const breath = Math.sin(time * 2.2) * (1 - walk);
  const swing = Math.cos(cycle * Math.PI * 2);

  // Sword arm: low and ready at a march, pumping at a run.
  let sword = [mix(14 + 16 * swing * walk, -6 + 46 * swing, run * walk) + breath, mix(-58, -88, run * walk), mix(58, 34, run * walk) + 6 * swing * walk];
  // Shield arm: always up and forward, guarding his front.
  let shield = [mix(-38 - 7 * swing * walk, -34 - 16 * swing, run * walk) + breath, mix(-72, -82, run * walk)];

  // Sitting behind the shield, and tucking it in for a leap.
  shield = [mix(shield[0], -64, crouch), mix(shield[1], -58, crouch)];
  sword = [mix(sword[0], 26, crouch), mix(sword[1], -92, crouch), mix(sword[2], 82, crouch)];
  shield = [mix(shield[0], -72, air), mix(shield[1], -52, air)];
  sword = [mix(sword[0], -132, air), mix(sword[1], -46, air), mix(sword[2], -20, air)];

  let weapon = "sword";
  let slash = 0;
  if (action) {
    const t = Math.min(1, action.t / EQUIPMENT[action.name].time);
    if (action.name === "sword") {
      sword = along(STRIKE, t, sword);
      shield = [mix(shield[0], -14, Math.sin(Math.PI * t) * 0.7), shield[1]]; // opens as he cuts
      slash = t > 0.34 && t < 0.72 ? Math.sin((Math.PI * (t - 0.34)) / 0.38) : 0;
    } else {
      // Sheathe, draw a javelin over the shoulder, throw, and take up the sword again.
      sword = along(THROW, t, sword);
      shield = [mix(shield[0], -82, Math.sin(Math.PI * t)), mix(shield[1], -28, Math.sin(Math.PI * t))];
      weapon = t < 0.18 ? "none" : t < EQUIPMENT.javelin.release ? "javelin" : t < 0.8 ? "none" : "sword";
    }
  }

  const pose = {
    ...base,
    rightShoulder: sword[0] - base.spine, rightElbow: sword[1],
    leftShoulder: shield[0] - base.spine, leftElbow: shield[1],
  };
  // While a javelin is in his hand it is no longer in the case.
  return { pose, gear: { weapon, angle: sword[2], slash, javelins: weapon === "javelin" ? Math.max(0, javelins - 1) : javelins } };
}
