// Animation, written for a man facing right. Facing left is the same pose mirrored.
// "right" limbs are the near side, "left" limbs are the far side.
//
// The feet are placed first and the knees are solved from them (inverse kinematics),
// so a planted foot stays planted instead of sliding over the ground.

const THIGH = 56;
const SHIN = 54;

export const STAND_HEIGHT = 106; // pelvis above the ankles
export const CROUCH_HEIGHT = 60;

// stride: how far a foot travels. stance: share of each step spent on the ground.
export const GAIT = {
  walk: { stride: 62, stance: 0.6, lift: 18, speed: 150 },
  crouch: { stride: 54, stance: 0.66, lift: 11, speed: 72 },
  run: { stride: 92, stance: 0.38, lift: 38 }, // under half the step on the ground: both feet fly
};

export const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (t) => t * t * (3 - 2 * t);
const deg = (r) => (r * 180) / Math.PI;

// Where one foot is at a point (0..1) of the step cycle.
function step(u, { stride, stance, lift }) {
  if (u < stance) {
    return { x: stride * (0.5 - u / stance), lift: 0, tilt: 0 };
  }
  const v = (u - stance) / (1 - stance);
  return {
    x: stride * (smooth(v) - 0.5),
    lift: lift * Math.sin(Math.PI * v),
    tilt: 28 * Math.sin(2 * Math.PI * v), // toe drops on push off, rises before landing
  };
}

// Two-bone IK: hip and knee angles that put the ankle at (x, y) from the pelvis.
export function solveLeg(x, y) {
  const d = clamp(Math.hypot(x, y), 20, THIGH + SHIN - 0.01);
  const aim = Math.atan2(-x, y);
  const a = Math.acos(clamp((THIGH ** 2 + d ** 2 - SHIN ** 2) / (2 * THIGH * d), -1, 1));
  const b = Math.acos(clamp((SHIN ** 2 + d ** 2 - THIGH ** 2) / (2 * SHIN * d), -1, 1));
  const hip = deg(aim - a); // the knee always points forward
  return { hip, knee: deg(aim + b) - hip };
}

const SIDES = [
  ["right", 0, 1],
  ["left", 0.5, -1],
];

const gaitFor = (crouch, run = 0) =>
  Object.fromEntries(["stride", "stance", "lift"].map((key) => [key, mix(mix(GAIT.walk[key], GAIT.crouch[key], crouch), GAIT.run[key], run)]));

// walk, crouch, air: 0..1 blends. cycle: step position. time: seconds, for breathing.
// ups: how far each foot's ground is above the level the body is standing at.
// Where each foot is along the ground, measured forwards from the pelvis.
export function footPositions({ walk, crouch, cycle, run = 0, spread = 0 }) {
  const gait = gaitFor(crouch, run);
  return Object.fromEntries(
    SIDES.map(([side, offset, near]) => {
      const moving = step((cycle + offset) % 1, gait);
      const rest = (near > 0 ? mix(13, 30, crouch) : mix(-11, -20, crouch)) + near * spread * (1 - crouch);
      const x = mix(rest, moving.x, walk) + 10 * crouch; // hips sit back when crouched
      return [side, x];
    })
  );
}

// slope: rise per step forwards. He leans into a climb and sits back on the way down.
export function makePose({ walk, crouch, air, cycle, time, slope = 0, run = 0, spread = 0 }, ups = { right: 0, left: 0 }) {
  const pose = {};
  const breath = Math.sin(time * 2.2) * (1 - walk);

  const gait = gaitFor(crouch, run);

  // Pelvis height: breathes when idle and bobs twice per cycle when walking.
  const bob = Math.cos(cycle * Math.PI * 4) * mix(2.5, 1.5, crouch) * walk;
  const spring = -Math.cos((cycle - 0.19) * Math.PI * 4) * 6; // a runner is highest between steps
  const height = mix(STAND_HEIGHT - 3 * walk, CROUCH_HEIGHT, crouch) + mix(bob, spring * walk, run) - 8 * run * walk - spread * 0.3 * (1 - walk) * (1 - crouch) + breath * 0.8;

  const lean = mix(mix(2, 8, walk), mix(38, 44, walk), crouch) + air * 6 + breath * 0.8 + clamp(slope * 16, -9, 16) * (1 - air) + 12 * run * walk;
  pose.spine = 180 + lean;
  pose.neck = -lean * 0.45; // keep the eyes on the road
  pose.head = -lean * 0.3;

  const footX = footPositions({ walk, crouch, cycle, run, spread });

  for (const [side, offset, near] of SIDES) {
    const moving = step((cycle + offset) % 1, gait);
    const up = Math.min(ups[side] * (1 - air), height - 28); // never fold the leg flat
    let x = mix(footX[side], near > 0 ? 24 : -18, air); // tuck the legs in a jump
    let y = height - up - moving.lift * walk;
    y = mix(y, near > 0 ? 66 : 88, air);

    const { hip, knee } = solveLeg(x, y);
    const foot = -90 + (moving.tilt * walk - deg(Math.atan(slope))) * (1 - air) + 30 * air;
    pose[`${side}Hip`] = hip;
    pose[`${side}Knee`] = knee;
    pose[`${side}Ankle`] = foot - hip - knee;

    // Arm angles in the world: 0 hangs down, negative reaches forward.
    const swing = Math.cos((cycle + offset) * Math.PI * 2);
    let shoulder = mix(near > 0 ? -5 : 9, 30 * swing - 4, walk);
    let elbow = mix(-14, -24 - 14 * Math.max(0, -swing), walk);
    shoulder = mix(shoulder, (near > 0 ? -34 : -8) + 12 * swing * walk, crouch);
    elbow = mix(elbow, near > 0 ? -72 : -60, crouch);
    shoulder = mix(shoulder, near > 0 ? -145 : -105, air);
    elbow = mix(elbow, -28, air);

    pose[`${side}Shoulder`] = shoulder - pose.spine;
    pose[`${side}Elbow`] = elbow;
  }

  return { pose, height };
}
