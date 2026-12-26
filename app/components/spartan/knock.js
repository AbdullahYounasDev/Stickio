// What a great blow does to him. Unguarded, he is thrown off his feet, lands on his back,
// and climbs up again by way of one knee. With something solid close behind, he is only
// driven down to one knee against it. Behind the shield he keeps his feet and slides.
import { track } from "../enemies/tween";

// moves: the share of the time during which he is still travelling.
export const KNOCK = {
  fall: { time: 1.25, speed: 440, moves: 0.55 },
  stagger: { time: 0.8, speed: 190, moves: 0.45 },
  slide: { time: 0.45, speed: 250, moves: 1.4 },
  held: { time: 0.9, speed: 0, moves: 1 }, // in the Warlord's fist
};
export const ROOM = 210; // how much clear road a fall needs behind him

export const knockSpeed = ({ kind, t }) => KNOCK[kind].speed * Math.max(0, 1 - t / KNOCK[kind].time / KNOCK[kind].moves);

// [moment, turned over, hips sunk, lean, sword arm, elbow, shield arm, elbow, near hip, knee, far hip, knee]
// Arm angles are set against the ground; legs against the body, so they turn over with it.
const FALL = [
  [0.0, 0, 0, -6, -30, -60, -60, -90, -20, 20, 14, 20],
  [0.1, -18, -14, -18, -150, -30, -120, -40, -62, 40, -8, 34], // the blow lifts him
  [0.22, -52, 24, -10, -172, -24, -140, -30, -74, 58, -34, 62],
  [0.34, -84, 112, 4, -150, -20, -126, -36, -66, 74, -40, 80], // down on his back
  [0.42, -78, 104, 10, -118, -40, -110, -50, -90, 92, -60, 96], // a small bounce
  [0.56, -86, 114, 2, -100, -20, -96, -30, -36, 50, -8, 16], // lies a moment
  [0.7, -34, 84, 30, -40, -30, -74, -70, -104, 112, -62, 96], // rolls up to sit
  [0.84, 0, 44, 20, 14, -40, -72, -80, -82, 92, 12, 96], // on one knee
  [1.0, 0, 0, 0, -30, -60, -60, -90, -20, 20, 14, 20],
];
const STAGGER = [
  [0.0, 0, 0, -6, -30, -60, -60, -90, -20, 20, 14, 20],
  [0.18, -8, -4, -20, -130, -40, -104, -60, -48, 30, 6, 30], // jolted back
  [0.45, 0, 42, 16, 20, -30, -70, -90, -78, 90, 16, 94], // down on one knee
  [0.7, 0, 40, 22, 6, -40, -74, -84, -78, 90, 14, 92],
  [1.0, 0, 0, 0, -30, -60, -60, -90, -20, 20, 14, 20],
];
const SLIDE = [
  [0.0, 0, 0, -6, -30, -60, -60, -90, -20, 20, 14, 20],
  [0.2, 0, 18, -14, 36, -84, -82, -52, -54, 40, 32, 46], // braced, heels dug in
  [0.65, 0, 16, -10, 32, -80, -80, -54, -48, 38, 30, 44],
  [1.0, 0, 0, 0, -30, -60, -60, -90, -20, 20, 14, 20],
];
// hoisted off his feet (hips "sunk" upwards), legs kicking
const HELD = [
  [0.0, 0, 0, -6, -30, -60, -60, -90, -20, 20, 14, 20],
  [0.2, -6, -26, -14, -120, -40, -140, -60, -40, 50, 12, 46],
  [0.45, 6, -58, -8, -60, -90, -150, -30, 6, 40, -38, 70],
  [0.65, -8, -62, -12, -130, -30, -100, -70, -42, 66, 10, 30],
  [0.85, -14, -56, -16, -90, -60, -130, -40, 0, 36, -30, 60],
  [1.0, -14, -50, -16, -90, -60, -130, -40, -10, 40, -20, 50],
];
const MOVES = { fall: FALL, stagger: STAGGER, slide: SLIDE, held: HELD };

const mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// pose: how he stands. Returns how he is instead: the pose, the degrees he has turned over,
// and how far his hips have sunk.
export function knockPose(knock, pose) {
  const t = knock.t / KNOCK[knock.kind].time;
  const [roll, sink, lean, sword, swordElbow, shield, shieldElbow, ...legs] = track(MOVES[knock.kind], t);
  const amount = ramp(t, 0, 0.08) * (knock.kind === "held" ? 1 : 1 - ramp(t, 0.86, 1)); // from how he stood, and back to it
  const spine = pose.spine + lean * amount;
  const set = (name, to) => mix(pose[name], to, amount);
  const next = { ...pose, spine };
  for (const [side, shoulder, elbow, hip, knee] of [["right", sword, swordElbow, legs[0], legs[1]], ["left", shield, shieldElbow, legs[2], legs[3]]]) {
    next[`${side}Shoulder`] = mix(pose[`${side}Shoulder`] + pose.spine, shoulder, amount) - spine;
    next[`${side}Elbow`] = set(`${side}Elbow`, elbow);
    next[`${side}Hip`] = set(`${side}Hip`, hip);
    next[`${side}Knee`] = set(`${side}Knee`, knee);
    next[`${side}Ankle`] = set(`${side}Ankle`, -90 - hip - knee);
  }
  return { pose: next, roll: roll * amount, sink: sink * amount };
}
