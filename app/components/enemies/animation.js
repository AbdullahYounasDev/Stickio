// How a swordsman moves. Every state sets every joint, so knees and elbows always work:
// marching, winding up, striking, reeling from a hit and going down.
// Angles are those of the skeleton; "world" arm angles hang down at 0 and reach forward negative.
import { makePose } from "../pose";
import { IMPACT_AT } from "./warlord";

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const blend = (a, b, t) => a.map((v, n) => mix(v, b[n], ease(t)));

// Keys are [moment, ...values]; returns the values at time t.
function track(keys, t) {
  const i = keys.findIndex(([at]) => at >= t);
  if (i === 0) return keys[0].slice(1);
  if (i < 0) return keys[keys.length - 1].slice(1);
  const [a, b] = [keys[i - 1], keys[i]];
  return blend(a.slice(1), b.slice(1), (t - a[0]) / (b[0] - a[0]));
}

// [seconds, pelvis height, spine, head, near hip, near knee, far hip, far knee, near arm, near elbow, far arm, far elbow]
const FALL = {
  // thrown off his feet: knees give, arms fly up, he lands on his back and rolls still
  back: [
    [0, 104, 172, -18, -10, 14, 12, 8, -40, -40, 20, -40],
    [0.18, 90, 158, -34, -34, 62, 2, 48, -140, -34, -96, -58],
    [0.42, 48, 128, -22, -88, 104, -46, 84, -186, -48, -150, -70],
    [0.66, 13, 90, 16, -108, 48, -78, 20, -250, -26, -236, -40],
    [0.8, 20, 96, 4, -112, 70, -80, 34, -262, -10, -244, -30],
    [1.05, 12, 90, 22, -96, 26, -76, 6, -266, -12, -250, -34],
  ],
  // onto his knees, a sway, then down on his face
  forward: [
    [0, 104, 184, 8, -6, 8, 8, 6, -30, -40, 8, -20],
    [0.3, 66, 186, 30, -38, 98, 4, 84, -8, -26, 12, -18],
    [0.62, 60, 176, 40, -10, 92, 8, 88, 2, -14, 16, -10],
    [0.92, 34, 224, 22, 20, 70, 36, 60, -70, -50, -50, -60],
    [1.16, 12, 270, -6, 82, 10, 90, 4, -102, -10, -88, -14],
    [1.3, 15, 266, -14, 84, 22, 92, 8, -97, -16, -86, -18],
    [1.5, 11, 270, -2, 85, 8, 91, 4, -92, -6, -86, -10],
  ],
};

// The spearman: [spear arm, elbow, spear angle, shield arm, elbow, lean, crouch]
const SPEAR = {
  ready: [-12, -66, 50, -52, -38, 2, 0.14],
  draw: [34, -104, 86, -62, -34, -6, 0.22], // drawing back to thrust
  thrust: [-76, -12, 91, -20, -60, 16, 0.3],
  charge: [-14, -78, 93, -74, -22, 22, 0.3], // spear levelled, head down behind the shield
  aim: [-212, -46, 76, -90, -6, -16, 0.18],
  hurl: [-70, -10, 104, -10, -40, 20, 0.24],
  coil: [40, -60, 118, -60, -44, 4, 0.55],
  sweep: [-58, -16, 122, -30, -54, 18, 0.62], // low, at the ankles
  block: [-6, -80, 40, -86, -54, -8, 0.3],
  stunned: [-10, -20, 140, 14, -10, 24, 0.3], // guard broken: the point in the dirt
};
const TELLS = { thrust: "draw", charge: "charge", throw: "aim", sweep: "coil" }; // how each is shown coming
const ENDS = { thrust: "thrust", charge: "charge", throw: "hurl", sweep: "sweep" };

function spearArms(foe) {
  const tell = TELLS[foe.attack] ?? "draw", end = ENDS[foe.attack] ?? "thrust";
  const [from, to, over] = {
    windup: ["ready", tell, 0.2],
    strike: ["draw", "thrust", 0.08],
    charge: ["charge", "charge", 0.1],
    hurl: ["aim", "hurl", 0.1],
    sweep: ["coil", "sweep", 0.12],
    recover: [end, "ready", foe.power.recover * 0.8],
    block: ["ready", "block", 0.08],
    stunned: ["block", "stunned", 0.25],
  }[foe.state] ?? ["ready", "ready", 1];
  return blend(SPEAR[from], SPEAR[to], foe.t / over);
}

// Returns the pose, the pelvis height and the angle of the sword or spear.
export function swordsmanPose(foe, time) {
  // Beheaded by the finisher, he stays kneeling a moment before he topples.
  const kneeling = foe.state === "yield" || (foe.executed && foe.t < 0.8);
  if (foe.state === "dead" && !kneeling) {
    const [height, spine, head, rHip, rKnee, lHip, lKnee, rArm, rElbow, lArm, lElbow] = track(FALL[foe.fall ?? "back"], foe.executed ? foe.t - 0.8 : foe.t);
    const foot = (hip, knee) => -90 - (hip + knee) * 0.35;
    return {
      height,
      pose: {
        spine, neck: head * 0.4, head: head * 0.6,
        rightHip: rHip, rightKnee: rKnee, rightAnkle: foot(rHip, rKnee),
        leftHip: lHip, leftKnee: lKnee, leftAnkle: foot(lHip, lKnee),
        rightShoulder: rArm - spine, rightElbow: rElbow, leftShoulder: lArm - spine, leftElbow: lElbow,
      },
    };
  }

  // knees a little bent: he comes on like a fighter, not a stroller
  // Beaten to his knees, weapon gone, head hanging, breathing hard.
  if (kneeling) {
    const heave = Math.sin(time * 5) * 3;
    const spine = 202 + heave;
    return {
      height: 62,
      pose: {
        spine, neck: 14, head: 22 + heave,
        rightHip: -74, rightKnee: 92, rightAnkle: -104,
        leftHip: 6, leftKnee: 92, leftAnkle: -150,
        rightShoulder: -26 - spine, rightElbow: -18, leftShoulder: -4 - spine, leftElbow: -24,
      },
    };
  }

  const boss = foe.kind === "champion";
  const flying = foe.state === "leap" || foe.state === "entrance";
  const gather = boss && foe.state === "windup" && foe.attack === "leap" ? clamp(foe.t / 0.3) : 0; // crouching to spring
  const spear = foe.kind === "spearman" ? spearArms(foe) : null;
  const run = foe.state === "charge" ? 1 : 0;
  const { pose, height } = makePose({ walk: foe.walk, crouch: spear ? spear[6] : 0.14 + gather * 0.6, air: flying ? 1 : 0, cycle: foe.cycle, time: time + foe.seed, run, spread: spear ? 12 : 10 });
  const swing = Math.cos(foe.cycle * Math.PI * 2) * foe.walk;
  const { recover } = foe.power;
  const windup = foe.attack === "wave" ? 0.75 : foe.power.windup * (foe.crush ? 1.7 : 1); // the big blows are raised longer

  // [sword arm, elbow, blade, free arm, free elbow, lean, drop of the pelvis]
  // The Warlord walks tall with his axe laid back over his shoulder.
  const ready = boss ? [-32 + 3 * swing, -128, -48, 8 - 18 * swing, -26, -6, -2] : [-30 + 10 * swing, -58, 34, 20 - 24 * swing, -52, 0, 0]; // sword out in front, the other hand back
  const raised = [-188, -58, -62, -84, -30, -10, -2];
  const cut = [-46, -10, 138, 14, -50, 22, 14];
  let arms = ready;
  if (foe.state === "windup") arms = blend(ready, raised, foe.t / (windup * 0.6));
  if (foe.state === "strike") arms = blend(raised, cut, foe.t / (boss ? IMPACT_AT : 0.08)); // the blade arrives as the harm is done
  if (flying) arms = raised;
  // Axe across his body to turn a blow.
  if (foe.state === "block") arms = [-84, -78, 4, -66, -66, -6, 4];
  // Guard broken: slumped, axe head in the dirt, swaying.
  if (foe.state === "stunned") arms = [-12, -14, 148, 6, -12, 24 + Math.sin(foe.t * 7) * 6, 16];
  if (foe.state === "recover") arms = blend(cut, ready, (foe.t - recover * 0.35) / (recover * 0.55));
  // A challenge: axe thrust to the sky, fist clenched, head thrown back.
  const proud = foe.state === "taunt" ? Math.min(1, foe.t / 0.25, Math.max(0, (foe.lasts - foe.t) / 0.25)) : 0;
  if (proud) arms = blend(arms, [-172, -14, -6, -40, -112, -10, -3], proud);
  if (spear) arms = [...spear.slice(0, 6), 0];
  let [shoulder, elbow, blade, free, freeElbow, lean, sink] = arms;

  // His sword arm gone, he punches with the other.
  if (foe.lost.right) {
    const guard = [-50 - 14 * swing, -100];
    const back = [26, -112];
    const punch = [-96, -4];
    let fist = guard;
    if (foe.state === "windup") fist = blend(guard, back, foe.t / (windup * 0.6));
    if (foe.state === "strike") fist = blend(back, punch, foe.t / 0.08);
    if (foe.state === "recover") fist = blend(punch, guard, (foe.t - recover * 0.35) / (recover * 0.55));
    [free, freeElbow] = fist;
    [shoulder, elbow] = [-24 - 10 * swing, -30]; // the stump stays down
  }

  // Reeling: chest thrown back, arms flung, one knee giving.
  const reel = foe.state === "maimed" ? 0.7 + 0.3 * Math.sin(foe.t * 11) : 0;
  const jolt = foe.state === "hurt" ? Math.sin(Math.PI * clamp(foe.t / 0.35)) : reel;
  const snap = foe.snap > 0 ? Math.sin(Math.PI * clamp((0.6 - foe.snap) / 0.6)) ** 0.6 : 0; // head thrown back
  const spine = pose.spine + lean - 22 * jolt - 14 * snap;
  const step = ["strike", "recover", "stunned", "block"].includes(foe.state) ? sink : 0;

  return {
    height: height - step * 0.5 - jolt * 8,
    blade: blade + 40 * jolt,
    pose: {
      ...pose,
      spine,
      neck: pose.neck - 30 * snap,
      head: pose.head - 8 * jolt - 34 * snap - 24 * proud,
      rightHip: pose.rightHip - step - 12 * jolt, rightKnee: pose.rightKnee + step * 1.5 + 26 * jolt,
      leftHip: pose.leftHip + 16 * jolt, leftKnee: pose.leftKnee + 14 * jolt,
      rightShoulder: mix(shoulder, -96, jolt) - spine, rightElbow: mix(elbow, -28, jolt),
      leftShoulder: mix(mix(free, -128, jolt), -100, snap) - spine, leftElbow: mix(freeElbow, -40, jolt),
    },
  };
}
