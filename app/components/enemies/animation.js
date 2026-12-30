// How a swordsman moves. Every state sets every joint, so knees and elbows always work:
// marching, winding up, striking, reeling from a hit and going down.
// Angles are those of the skeleton; "world" arm angles hang down at 0 and reach forward negative.
import { makePose } from "../pose";
import { championMotion } from "./championMotion";
import { spearMotion } from "./spearMotion";
import { blend, clamp, ease, mix, track } from "./tween";
import { IMPACT_AT } from "./warlord";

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

// Keeps his legs out of the ground as he goes down and gets up: a leg that would go into it
// swings up from the hip, and if that is not enough he is lifted. way: -1 forwards, 1 back.
function onGround({ pose, height, ...rest }, way) {
  const drop = (length, angle) => length * Math.cos((angle * Math.PI) / 180);
  const legs = {};
  for (const side of ["right", "left"]) {
    const [knee, ankle] = [pose[`${side}Knee`], pose[`${side}Ankle`]];
    // how far below the hips the lowest of knee, heel and toe is
    const low = (hip) => {
      const bent = drop(56, hip), heel = bent + drop(54, hip + knee);
      return Math.max(bent, heel, heel + drop(18, hip + knee + ankle));
    };
    let hip = pose[`${side}Hip`];
    for (let n = 0; n < 15 && low(hip) > height; n++) hip += way * 3;
    height = Math.max(height, low(hip));
    legs[`${side}Hip`] = hip;
  }
  return { ...rest, height, pose: { ...pose, ...legs } };
}

// Thrown off his feet, lying a moment, then pushing himself up again.
function tumblePose(foe, time) {
  // one who is soon up again (downFor) goes down as much quicker, so that he still lands flat
  const { downFor } = foe;
  const quick = downFor ? 2.2 : 1;
  const way = foe.fall === "forward" ? 1 : -1;
  const down = onGround(swordsmanPose({ ...foe, state: "dead", executed: false, t: foe.fall === "forward" ? Math.min(foe.t * 2.6, 1.5) : Math.min(foe.t * quick, 1.3) }, time), way);
  const rises = downFor ? 0.36 : 0.5;
  const up = ease((foe.t - ((downFor ?? 1.7) - rises)) / rises);
  if (!up) return down;
  const stand = swordsmanPose({ ...foe, state: "stand", t: 1 }, time);
  const pose = Object.fromEntries(Object.keys(stand.pose).map((k) => [k, mix(down.pose[k] ?? stand.pose[k], stand.pose[k], up)]));
  return onGround({ pose, height: mix(down.height, stand.height, up), blade: stand.blade }, way);
}

// Returns the pose, the pelvis height and the angle of the sword or spear.
export function swordsmanPose(foe, time) {
  if (foe.state === "tumble") return tumblePose(foe, time);
  // Beheaded by the finisher, he stays kneeling a moment before he topples.
  const kneeling = foe.state === "yield" || (foe.executed && foe.t < 0.8) || (foe.smitten && foe.t < 0.12);
  if (foe.state === "dead" && !kneeling) {
    const [height, spine, head, rHip, rKnee, lHip, lKnee, rArm, rElbow, lArm, lElbow] = track(FALL[foe.fall ?? "back"], foe.executed ? foe.t - 0.8 : foe.smitten ? Math.max(0, foe.t - 0.12) : foe.t);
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
    const look = foe.look ?? 0; // (as something comes down out of the sky)
    return {
      height: 62,
      pose: {
        spine: spine - 12 * look, neck: 14 - 34 * look, head: mix(22 + heave, -34, look),
        rightHip: -74, rightKnee: 92, rightAnkle: -104,
        leftHip: 6, leftKnee: 92, leftAnkle: -150,
        rightShoulder: -26 - spine, rightElbow: -18, leftShoulder: -4 - spine, leftElbow: -24,
      },
    };
  }

  const boss = foe.kind === "champion";
  const flying = foe.state === "leap" || foe.state === "entrance";
  const gather = boss && foe.state === "windup" && foe.attack === "leap" ? clamp(foe.t / 0.3) : 0; // crouching to spring
  const spear = foe.kind === "spearman" && !foe.unarmed ? spearMotion(foe, time) : foe.kind === "champion" ? championMotion(foe) : null;
  const run = foe.state === "charge" || foe.state === "flee" || foe.rushing ? 1 : 0;
  const { pose, height } = makePose({ walk: foe.walk, crouch: spear ? 0.14 : 0.14 + gather * 0.6, air: flying ? 1 : 0, cycle: foe.cycle, time: time + foe.seed, run, spread: spear ? 12 : 10 });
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
  const bellow = foe.state === "roar" && foe.t > 0.1 && foe.t < 0.8 ? 1 : 0; // head thrown right back
  const proud = foe.state === "taunt" ? Math.min(1, foe.t / 0.25, Math.max(0, (foe.lasts - foe.t) / 0.25)) : 0;
  if (proud) arms = blend(arms, [-172, -14, -6, -40, -112, -10, -3], proud);
  if (spear) arms = [...spear.pose.slice(0, 6), 0];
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

  // Planted: the legs stand as the move says, and the hips ride as high as the longer leg.
  let tall = height;
  if (spear?.planted) {
    const [rHip, rKnee, lHip, lKnee] = spear.pose.slice(6);
    const reach = (hip, knee) => 56 * Math.cos((hip * Math.PI) / 180) + 54 * Math.cos(((hip + knee) * Math.PI) / 180);
    tall = Math.max(reach(rHip, rKnee), reach(lHip, lKnee));
    Object.assign(pose, { rightHip: rHip, rightKnee: rKnee, rightAnkle: -90 - rHip - rKnee, leftHip: lHip, leftKnee: lKnee, leftAnkle: -90 - lHip - lKnee, spine: 180, neck: -4, head: -4 });
  }

  // Fled: both arms thrown up and flapping.
  if (foe.state === "flee") {
    const flap = Math.sin(time * 19 + foe.seed) * 34;
    [shoulder, elbow, free, freeElbow, lean] = [-168 + flap, -26, -196 - flap, -30, 6];
  }

  // Reeling: chest thrown back, arms flung, one knee giving.
  const reel = foe.state === "maimed" ? 0.7 + 0.3 * Math.sin(foe.t * 11) : 0;
  const jolt = foe.state === "hurt" ? Math.sin(Math.PI * clamp(foe.t / 0.35)) : reel;
  const snap = foe.snap > 0 ? Math.sin(Math.PI * clamp((0.6 - foe.snap) / 0.6)) ** 0.6 : 0; // head thrown back
  const spine = pose.spine + lean - 22 * jolt - 14 * snap;
  const step = ["strike", "recover", "stunned", "block"].includes(foe.state) ? sink : 0;

  return {
    height: tall - step * 0.5 - jolt * 8,
    blade: blade + 40 * jolt,
    pose: {
      ...pose,
      spine,
      neck: pose.neck - 30 * snap,
      head: pose.head - 8 * jolt - 34 * snap - 24 * proud - 30 * bellow,
      rightHip: pose.rightHip - step - 12 * jolt, rightKnee: pose.rightKnee + step * 1.5 + 26 * jolt,
      leftHip: pose.leftHip + 16 * jolt, leftKnee: pose.leftKnee + 14 * jolt,
      rightShoulder: mix(shoulder, -96, jolt) - spine, rightElbow: mix(elbow, -28, jolt),
      leftShoulder: mix(mix(free, -128, jolt), -100, snap) - spine, leftElbow: mix(freeElbow, -40, jolt),
    },
  };
}
