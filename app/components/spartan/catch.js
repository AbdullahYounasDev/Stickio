// Calling the hammer home and catching it. Rules and measures for the picture only: the
// flight, what it strikes and when it arrives are all in enemies/thrown.js.
export const CATCH = { time: 0.65, great: 0.85 }; // great: home from the Forge Storm
export const HOME = 118; // the height above his feet that it flies for (thrown.js)

const ramp = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const soft = (u) => u * u * (3 - 2 * u);

// The way it is coming, from him: forwards and up.
export const comingFrom = (dx, dy, facing) => [dx * (facing < 0 ? -1 : 1), dy];

// The arm stretched that way. 0 hangs down, -90 reaches ahead, -180 straight up; a hammer
// coming from high behind is reached for over the shoulder.
export function armTo([forward, up]) {
  const angle = (Math.atan2(-forward, -up) * 180) / Math.PI;
  return angle > 90 ? angle - 360 : angle;
}

// Is it on its way back to him?
export const homing = (thrown) => (thrown?.kind === "hammer" ? thrown.homing ?? 0 : 0);

// How the catch goes, u: 0..1. rest: how he holds the hammer. Returns the sword arm
// [shoulder, elbow, angle], how far he leans back (0..1) and how far through the slide.
export function catchOf(u, arm, rest) {
  const held = ((rest[2] % 360) + 360) % 360; // (so that it turns on, never back)
  const keys = [
    [0, arm, -8, arm + 180], // arm out, the haft in line with it
    [0.3, 40, -18, 224], // the weight swings it down and back
    [0.48, 48, -26, 232],
    [0.86, rest[0], rest[1], held + 360], // one turn in his hand
    [1, rest[0], rest[1], held + 360],
  ];
  const i = Math.max(1, keys.findIndex(([at]) => at >= u));
  const [a, b] = [keys[i - 1], keys[i]];
  const s = soft(ramp(u, a[0], b[0]));
  return {
    sword: [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * s),
    lean: soft(ramp(u, 0.02, 0.24)) * (1 - soft(ramp(u, 0.45, 0.85))),
    slide: (1 - (1 - ramp(u, 0, 0.38)) ** 2) * (1 - soft(ramp(u, 0.55, 1))),
  };
}

// Where his hammer hand is, from his hips, in his own frame (facing right, y down).
export function handOf(pose) {
  const rad = Math.PI / 180;
  const bone = (angle, length) => [-Math.sin(angle * rad) * length, Math.cos(angle * rad) * length];
  const upper = pose.spine + pose.rightShoulder;
  const [ux, uy] = bone(upper, 42), [fx, fy] = bone(upper + pose.rightElbow, 44);
  return [-64 * Math.sin(pose.spine * rad) + ux + fx, 64 * Math.cos(pose.spine * rad) + uy + fy];
}
