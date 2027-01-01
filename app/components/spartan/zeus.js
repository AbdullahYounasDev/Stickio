// The finisher only the Axe of Zeus has. He is gone in a flash, hangs in the top corner of
// the screen with the axe behind his head, throws it into the kneeling Warlord, flies after
// it, drives it deeper, and tears it out. Times in seconds from the press. Rules and measures
// only: where he is and what he reaches for. Joints are solved from the hands and feet, so
// both hands are on the haft because they are put there.
import { surface } from "../level";
import { mix, solveLeg } from "../pose";
import { ZEUS_LENGTH } from "./weapons";

export const ZEUS = {
  time: 5.2,
  vanish: 0.08, // he is gone
  look: 0.35, // the Warlord raises his head and searches
  sky: 1.05, // lightning opens in the corner, and there he hangs
  wind: 1.72, // the slow moment before the throw
  hurl: 1.98, // the axe leaves his hands
  hit: 2.18, // and is in the Warlord's chest
  leap: 2.24, // he flies after it
  grab: 2.46, // both hands on it, his feet against the man
  push: 2.72, // driving it in
  deep: 2.98, // face to face
  pull: 3.3, // he throws his weight back
  out: 3.58, // and it is out
  bolt: 4.08, // the last bolt, when the blood has been seen
  falls: 4.14,
  lands: 4.2,
  pose: 4.46, // the axe raised
  stand: 92, // how far from the Warlord he lands
};

export const SCALE = 0.75; // the size of the man in the scene
export const GRIP = 18; // from one hand to the other along the haft
const HAFT = ZEUS_LENGTH + 4; // from the grip to where the blade bites
const HIP = (106 + 6) * SCALE; // his hips above the road when he stands
const BITE = 122; // the angle it stands in him at: from upright, towards the front

const ramp = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const soft = (u) => u * u * (3 - 2 * u);
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const along = (angle) => [Math.sin(rad(angle)), -Math.cos(rad(angle))]; // down the haft, towards the head

// Not to be seen: between the flash and his appearing.
export const unseen = (t) => t >= ZEUS.vanish && t < ZEUS.sky;

// How far the blow drives the kneeling man back, and how deep the blade is.
export const slideOf = (t) => 24 * (1 - (1 - ramp(t, ZEUS.hit, ZEUS.hit + 0.22)) ** 2);
export const depthOf = (t) => 14 * soft(ramp(t, ZEUS.push, ZEUS.deep));

// Is the axe standing in the Warlord with no hand on it?
export const axeLoose = (t) => t >= ZEUS.hurl && t < ZEUS.grab;

// Where he hangs: as far into the top corner on that side as he can be, whole and clear of
// the bars. view: { camera, width, top, scale } in world units; scale: screen points per unit.
export function perchOf({ mark, side }, view) {
  const y = view.top - (side < 0 ? 122 : 70) / view.scale - 156; // (the gauges are on the left)
  const edge = (side < 0 ? view.camera : view.camera + view.width) - side * (12 / view.scale + 122);
  // a cliff in the corner pushes him in from it, as little as will clear it
  for (let x = edge; (mark - x) * side < -160; x -= side * 30) {
    if (surface(x) + 96 <= y) return { x, y };
  }
  return { x: edge, y: Math.max(y, surface(edge) + 96) };
}

// How far the view stands back while he hangs up there: further on a low screen, where the
// bars take more of the sky. height: of the screen, in points.
export const skyZoom = (height) => Math.max(0.74, Math.min(0.94, 0.74 + (height - 360) / 1400));

// Each track: [time, ...values], eased from one to the next.
function read(track, t) {
  const i = track.findIndex(([at]) => at >= t);
  if (i <= 0) return track[i < 0 ? track.length - 1 : 0].slice(1);
  const [a, b] = [track[i - 1], track[i]];
  const u = soft(ramp(t, a[0], b[0]));
  return a.slice(1).map((v, n) => mix(v, b[n + 1], u));
}

const { sky, wind, hurl, leap, grab, push, deep, pull, out, lands, pose, time } = ZEUS;
// lean, the near hand (x, y from his hips, facing the enemy), the angle of the haft
const BODY = [
  [sky, -12, -28, -136, -114], [wind - 0.2, -16, -36, -136, -120], [wind, -27, -56, -126, -134], [hurl - 0.08, -29, -60, -122, -138],
  [hurl, 30, 88, -66, 86], [hurl + 0.16, 36, 76, -18, 130], [leap, 40, 70, -30, 118], [grab - 0.1, 50, 92, -40, 120],
  [grab, 12, 52, -42, BITE], [push, 10, 50, -42, BITE], [deep, 27, 45, -44, BITE], [pull - 0.06, 24, 46, -43, BITE],
  [pull + 0.14, -18, 40, -48, BITE - 4], [out, -24, 34, -62, 96], [out + 0.18, -14, 18, -108, 34], [lands, 16, 40, -34, 62],
  [lands + 0.08, 8, 30, -44, 44], [pose, -6, 14, -140, 2], [pose + 0.14, -7, 14, -141, 0], [time, 2, 26, -40, 40],
];
// where the far hand goes when it is not on the haft
const FREE = [[hurl, 88, -66], [hurl + 0.14, 66, -8], [leap, 50, -22], [grab - 0.1, 88, -44], [lands + 0.05, 30, -40], [pose, 34, -44], [time, 30, -36]];
// both feet, from his hips
const FEET = [
  [sky, 20, 88, -50, 72], [wind, -4, 90, -68, 54], [hurl, 46, 60, -48, 72], [leap, 10, 86, -50, 66], [grab - 0.1, -46, 70, -78, 44],
  [out, 58, 70, 20, 88], [out + 0.18, 40, 74, -40, 70], [lands, 32, 76, -30, 76], [lands + 0.1, 32, 76, -30, 76], [time, 13, 104, -11, 104],
];

const both = (t) => (t >= ZEUS.sky && t < ZEUS.hurl) || (t >= ZEUS.grab && t < ZEUS.out + 0.06);

// Where the haft's grip is while it stands in him, in the world. pulled: 0..1 coming out.
function stuck(action, t, pulled = 0) {
  const { mark, floor, dir } = action;
  const [ux, uy] = along(BITE);
  const back = depthOf(t) - 46 * pulled;
  const head = { x: mark + dir * (slideOf(t) - 3 + back * ux), y: floor + 106 - back * uy * SCALE };
  return { x: head.x - dir * ux * HAFT * SCALE, y: head.y + uy * HAFT * SCALE };
}

// His hips, in the world.
function hips(action, t) {
  const { perch, floor, stand, dir } = action;
  const from = perch ?? { x: stand, y: floor + 380 };
  const hung = { x: from.x, y: from.y + Math.sin((t - sky) * 5) * 4 };
  const held = (at) => {
    const [, hx, hy] = read(BODY, at);
    const g = stuck(action, at, soft(ramp(at, pull, out)));
    return { x: g.x - dir * hx * SCALE, y: g.y + hy * SCALE };
  };
  const between = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) });
  if (t < hurl) return hung;
  if (t < leap) return { x: hung.x + dir * 14 * soft(ramp(t, hurl, leap)), y: hung.y };
  if (t < grab) return between({ x: from.x + dir * 14, y: hung.y }, held(grab), ramp(t, leap, grab) ** 1.5);
  if (t < out) return held(t);
  const down = { x: stand, y: (action.road ?? floor) + HIP };
  if (t < lands) {
    const u = ramp(t, out, lands);
    const at = between(held(out), down, soft(u));
    return { x: at.x, y: at.y + Math.sin(Math.PI * u) * 46 };
  }
  // the knees give as he lands, and he comes up again with the axe
  return { x: down.x, y: down.y - 26 * Math.sin(Math.PI * Math.min(1, ramp(t, lands, pose))) };
}

// Arm and leg angles that put a hand or a foot at a point. From the shoulder: 0 hangs
// straight down, negative reaches forward.
function reach([x, y]) {
  const d = Math.max(6, Math.min(85.99, Math.hypot(x, y)));
  const elbow = -Math.acos(Math.max(-1, Math.min(1, (d * d - 42 * 42 - 44 * 44) / (2 * 42 * 44))));
  return { shoulder: deg(Math.atan2(-x, y) - Math.atan2(44 * Math.sin(elbow), 42 + 44 * Math.cos(elbow))), elbow: deg(elbow) };
}

// Everything about him at one moment. action: { t, dir, mark, floor, stand, perch }.
export function sceneAt(action, t = action.t) {
  const { dir, mark, floor, stand } = action;
  const at = hips(action, t);
  const [lean, hx, hy, angle] = read(BODY, t);
  const shoulder = [64 * Math.sin(rad(lean)), -64 * Math.cos(rad(lean))];
  const [ux, uy] = along(angle);
  const held = t >= grab || t < hurl;
  const near = [hx, hy];
  const far = both(t) ? [hx + ux * GRIP, hy + uy * GRIP] : read(FREE, t);
  const arm = (hand) => reach([hand[0] - shoulder[0], hand[1] - shoulder[1]]);
  const [rx, ry, lx, ly] = read(FEET, t);
  // (he ends on the road where he lands, which may lie a little above or below the man's)
  // while he is on the man, his feet stay planted against him
  const on = soft(ramp(t, leap, grab + 0.1)) * (1 - soft(ramp(t, out - 0.04, out + 0.14)));
  const local = (x, y) => [((x - at.x) * dir) / SCALE, (at.y - y) / SCALE];
  const chest = mark + dir * slideOf(t);
  const foot = (air, x, y) => {
    const planted = local(chest - dir * x, floor + y);
    return [mix(air[0], planted[0], on), mix(air[1], planted[1], on)];
  };
  const right = foot([rx, ry], 40, 66), left = foot([lx, ly], 56, 40);
  // the axe, when no hand has it: spinning down to him, then standing in him
  let axe = null;
  if (axeLoose(t)) {
    const end = stuck(action, t);
    if (t >= ZEUS.hit) axe = { ...end, angle: BITE };
    else {
      const start = hips(action, hurl - 0.001);
      const [, sx, sy, sa] = read(BODY, hurl);
      const u = ramp(t, hurl, ZEUS.hit);
      axe = { x: mix(start.x + dir * sx * SCALE, end.x, u), y: mix(start.y - sy * SCALE, end.y, u), angle: mix(sa, BITE + 720, u) };
    }
  }
  return {
    x: at.x, y: at.y, lean, angle, held, both: both(t), near, far, arms: [arm(near), arm(far)], feet: [right, left],
    legs: [solveLeg(...right), solveLeg(...left)], toes: -30 * on, axe, stand, shielded: t >= lands + 0.08, charged: t >= sky && t < grab, t,
    // from world hips to the road, for the camera and the tests
    low: at.y - floor,
  };
}

// The same, put on the man as he is drawn. stance, gear: how he would stand and what he
// wears. Returns the pose, the gear, and where his hips are in the world.
export function zeusFigure(action, stance, gear, height) {
  const t = action.t;
  const s = sceneAt(action);
  const spine = 180 + s.lean;
  const [near, far] = s.arms;
  const [right, left] = s.legs;
  const pose = {
    ...stance, spine, neck: -s.lean * 0.3, head: -s.lean * 0.25 + (t < ZEUS.grab ? 6 : 0),
    rightShoulder: near.shoulder - spine, rightElbow: near.elbow, leftShoulder: far.shoulder - spine, leftElbow: far.elbow,
    rightHip: right.hip, rightKnee: right.knee, leftHip: left.hip, leftKnee: left.knee,
    rightAnkle: -90 + s.toes - right.hip - right.knee, leftAnkle: -90 + s.toes - left.hip - left.knee,
  };
  // he ends as he stands, with no jump
  const home = soft(ramp(t, ZEUS.time - 0.3, ZEUS.time));
  const turn = (a, b) => a + ((((b - a) % 360) + 540) % 360 - 180) * home;
  if (home > 0) for (const key of Object.keys(pose)) pose[key] = turn(pose[key], stance[key]);
  const off = !s.shielded;
  return {
    pose,
    gear: {
      ...gear, arm: "zeus", weapon: s.held ? "sword" : "none", angle: s.angle, trail: null, sink: 0, twist: 0, roll: 0, spin: 1, block: 0, front: false,
      charged: s.charged, worn: { ...gear.worn, sword: true, shield: gear.worn.shield && !off, slung: gear.worn.shield && off },
    },
    x: mix(s.x, action.stand, home), y: mix(s.y, (action.road ?? action.floor) + (height + 6) * SCALE, home), scene: s,
  };
}
