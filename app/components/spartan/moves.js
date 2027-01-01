// How the Spartan carries himself. The legs come from the shared gait (pose.js);
// here the arms take up sword and shield, strike, block, throw and boast.
// Angles are in the world: 0 hangs down, negative reaches forwards, -180 is straight up.
import { armTo as axeArm, axeFigure, legsOf, wakeOf, AXE_MOVES } from "./axe";
import { CATCH, armTo, catchOf, comingFrom, HOME, homing } from "./catch";
import { EXECUTE, FURY_NEEDS, PLUNGE, SWORD, TAUNT, ULTIMATES } from "./combos";
import { hasItem } from "./controller";
import { armOf, CARRY, heldAt, hurlOf } from "./impale";
import { EQUIPMENT } from "./equipment";
import { STEP, weaponOf, STORM } from "./weapons";
import { TRIPS } from "./trips";

export const STANCE = 13; // his feet stand this much wider apart than a plain stick man's

const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const rad = (d) => (d * Math.PI) / 180;
// 0 → 1 as t goes from a to b, gently.
const ramp = (t, a, b) => smooth(Math.min(1, Math.max(0, (t - a) / (b - a))));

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

// How far each move tips his body forwards (+) or back (-).
const LEAN = {
  cut: (t) => 11 * Math.max(0, Math.sin(Math.PI * (t - 0.3) * 1.6)),
  thrust: (t) => 11 * Math.max(0, Math.sin(Math.PI * (t - 0.3) * 1.6)),
  spin: () => 4,
  dive: (t) => 34 * ramp(t, 0.2, 0.5) * (1 - ramp(t, 0.8, 1)),
  jab: (t) => 9 * ramp(t, 0.24, 0.44) * (1 - ramp(t, 0.66, 1)),
  drive: (t) => -8 * ramp(t, 0, 0.26) * (1 - ramp(t, 0.3, 0.46)) + 15 * ramp(t, 0.3, 0.5) * (1 - ramp(t, 0.74, 1)),
  pierce: (t) => -10 * ramp(t, 0, 0.3) * (1 - ramp(t, 0.36, 0.5)) + 28 * ramp(t, 0.36, 0.54) * (1 - ramp(t, 0.82, 1)),
  joust: (t) => 30 * ramp(t, 0.06, 0.22) * (1 - ramp(t, 0.72, 1)),
  skewer: (t) => 34 * ramp(t, 0.2, 0.5) * (1 - ramp(t, 0.8, 1)),
  slice: (t) => 18 * Math.sin(Math.PI * t),
  cross: (t) => 21 * Math.sin(Math.PI * t),
  flurry: (t) => 20 * ramp(t, 0.03, 0.12) * (1 - ramp(t, 0.38, 0.5)) - 14 * ramp(t, 0.4, 0.54) * (1 - ramp(t, 0.62, 0.7)) + 34 * ramp(t, 0.63, 0.72) * (1 - ramp(t, 0.88, 1)),
  rush: (t) => 26 * ramp(t, 0.05, 0.2) * (1 - ramp(t, 0.78, 1)),
  cyclone: () => 10,
  wheel: (t) => 34 * ramp(t, 0.05, 0.2) * (1 - ramp(t, 0.78, 1)),
  comet: (t) => 46 * ramp(t, 0.08, 0.2) * (1 - ramp(t, 0.62, 0.76)) - 14 * ramp(t, 0.76, 0.86) * (1 - ramp(t, 0.94, 1)),
  phalanx: (t) => -16 * ramp(t, 0.06, 0.2) * (1 - ramp(t, 0.22, 0.28)) + 24 * ramp(t, 0.22, 0.3) * (1 - ramp(t, 0.85, 1)),
  wrath: (t) => -18 * ramp(t, 0.16, 0.3) * (1 - ramp(t, 0.34, 0.4)) + 34 * ramp(t, 0.34, 0.42) * (1 - ramp(t, 0.82, 1)),
  thousand: (t) => 34 * ramp(t, 0.08, 0.16) * (1 - ramp(t, 0.62, 0.7)) - 8 * ramp(t, 0.68, 0.76) * (1 - ramp(t, 0.9, 1)),
  maul: (t) => -10 * ramp(t, 0.1, 0.45) * (1 - ramp(t, 0.48, 0.58)) + 24 * ramp(t, 0.48, 0.6) * (1 - ramp(t, 0.8, 1)),
  backswing: (t) => 8 * ramp(t, 0.1, 0.35) * (1 - ramp(t, 0.4, 0.55)) - 12 * ramp(t, 0.45, 0.65) * (1 - ramp(t, 0.8, 1)),
  quake: (t) => -18 * ramp(t, 0.1, 0.5) * (1 - ramp(t, 0.54, 0.64)) + 40 * ramp(t, 0.54, 0.66) * (1 - ramp(t, 0.86, 1)),
  ram: (t) => 20 * ramp(t, 0.1, 0.35) * (1 - ramp(t, 0.75, 1)),
  meteor: (t) => -14 * ramp(t, 0.05, 0.28) * (1 - ramp(t, 0.3, 0.45)) + 40 * ramp(t, 0.32, 0.5) * (1 - ramp(t, 0.85, 1)),
  fling: (t) => -12 * ramp(t, 0.05, 0.35) * (1 - ramp(t, 0.38, 0.5)) + 20 * ramp(t, 0.4, 0.55) * (1 - ramp(t, 0.8, 1)),
  punch: (t) => 9 * ramp(t, 0.1, 0.45) * (1 - ramp(t, 0.65, 1)),
  forge: (t) => -14 * ramp(t, 0.05, 0.16) * (1 - ramp(t, 0.18, 0.24)) + 16 * ramp(t, 0.2, 0.28) * (1 - ramp(t, 0.3, 0.4)),
  rap: (t) => 9 * ramp(t, 0.1, 0.45) * (1 - ramp(t, 0.65, 1)),
  edge: (t) => -10 * ramp(t, 0.05, 0.3) * (1 - ramp(t, 0.34, 0.45)) + 14 * ramp(t, 0.35, 0.55) * (1 - ramp(t, 0.75, 1)),
  whirl: (t) => 10 * ramp(t, 0.1, 0.3) * (1 - ramp(t, 0.75, 1)),
  shove: (t) => 24 * ramp(t, 0.06, 0.2) * (1 - ramp(t, 0.8, 1)),
  crash: (t) => -14 * ramp(t, 0.05, 0.25) * (1 - ramp(t, 0.28, 0.42)) + 38 * ramp(t, 0.3, 0.5) * (1 - ramp(t, 0.84, 1)),
  discus: (t) => -14 * ramp(t, 0.05, 0.34) * (1 - ramp(t, 0.38, 0.5)) + 18 * ramp(t, 0.4, 0.55) * (1 - ramp(t, 0.8, 1)),
  ricochet: (t) => -14 * ramp(t, 0.04, 0.16) * (1 - ramp(t, 0.2, 0.28)) + 16 * ramp(t, 0.22, 0.32) * (1 - ramp(t, 0.36, 0.46)),
  hew: (t) => -12 * ramp(t, 0.08, 0.38) * (1 - ramp(t, 0.4, 0.5)) + 26 * ramp(t, 0.4, 0.55) * (1 - ramp(t, 0.8, 1)),
  rive: (t) => 8 * ramp(t, 0.08, 0.3) * (1 - ramp(t, 0.34, 0.5)) - 12 * ramp(t, 0.4, 0.6) * (1 - ramp(t, 0.8, 1)),
  sunder: (t) => -18 * ramp(t, 0.1, 0.44) * (1 - ramp(t, 0.48, 0.58)) + 40 * ramp(t, 0.48, 0.6) * (1 - ramp(t, 0.86, 1)),
  reave: (t) => 20 * ramp(t, 0.1, 0.35) * (1 - ramp(t, 0.75, 1)),
  smite: (t) => -14 * ramp(t, 0.05, 0.28) * (1 - ramp(t, 0.3, 0.45)) + 40 * ramp(t, 0.32, 0.5) * (1 - ramp(t, 0.85, 1)),
  olympian: (t) => -12 * ramp(t, 0.08, 0.22) * (1 - ramp(t, 0.86, 1)),
  judgement: (t) => -16 * ramp(t, 0.1, 0.3) * (1 - ramp(t, 0.45, 0.55)) + 42 * ramp(t, 0.45, 0.56) * (1 - ramp(t, 0.86, 1)),
};

// man: the game's state. Returns the finished pose and what his hands are doing.
export function spartanPose(base, man) {
  const { walk, crouch, air, cycle, time } = man;
  const { run, action, javelins, block, trip, glow, fury = 0, hurt = 0, dead, shield: strength = 100 } = man.warrior;
  const has = (kind) => hasItem(man.warrior, kind);
  const breath = Math.sin(time * 2.2) * (1 - walk);
  const swing = Math.cos(cycle * Math.PI * 2);

  // Sword arm: low and ready at a march, pumping at a run.
  let sword = [mix(14 + 16 * swing * walk, -6 + 46 * swing, run * walk) + breath, mix(-58, -88, run * walk), mix(58, 34, run * walk) + 6 * swing * walk];
  // Shield arm: always forward, the elbow clear of his body.
  let shield = [mix(-46 - 6 * swing * walk, -40 - 16 * swing, run * walk) + breath, mix(-62, -76, run * walk)];

  // The spear is carried low at his side with the point forward and a little up.
  const spear = man.warrior.weapon === "spear";
  if (spear) sword = [mix(18 + 10 * swing * walk, 6 + 26 * swing, run * walk) + breath, mix(-74, -86, run * walk), mix(76, 68, run * walk) + 3 * swing * walk];
  // The Axe of Zeus is carried across his body, its head up before him.
  const zeus = man.warrior.weapon === "zeus";
  if (zeus) sword = [mix(4 + 12 * swing * walk, 8 + 34 * swing, run * walk) + breath, mix(-84, -96, run * walk), mix(36, 48, run * walk) + 4 * swing * walk];
  // The hammer is too heavy to hold up: it hangs low behind him.
  const hammer = man.warrior.weapon === "hammer";
  if (hammer) sword = [mix(30 + 8 * swing * walk, 20 + 30 * swing, run * walk) + breath, mix(-26, -48, run * walk), mix(-118, -104, run * walk) + 3 * swing * walk];
  // With the Aegis the other hand is empty: a fist held ready.
  const aegis = man.warrior.weapon === "aegis";
  if (aegis) sword = [mix(8 + 20 * swing * walk, 4 + 44 * swing, run * walk) + breath, -96, 40];
  sword = [mix(sword[0], 20, crouch), mix(sword[1], -92, crouch), mix(sword[2], spear ? 86 : 80, crouch)];
  sword = [mix(sword[0], spear ? -150 : -132, air), mix(sword[1], spear ? -80 : -46, air), mix(sword[2], spear ? 102 : -20, air)];
  shield = [mix(shield[0], -70, air), mix(shield[1], -54, air)];

  // Blocking: the shield comes up before him and the sword waits at his hip.
  shield = [mix(shield[0], -64, block), mix(shield[1], -46, block)];
  sword = [mix(sword[0], 42, block), mix(sword[1], -106, block), mix(sword[2], spear ? 88 : 98, block)];

  // Without the shield that arm swings free.
  if (!has("shield")) shield = [mix(12, 40 * -swing - 4, walk), mix(-18, -46, run)];

  // Twin blades: he goes crouched forward, one before him and one held back and low.
  const twins = man.warrior.weapon === "twins";
  let offAngle = -118;
  if (twins) {
    sword = [mix(mix(mix(-14 + 14 * swing * walk, 4 + 40 * swing, run * walk) + breath, -30, crouch), -150, air), mix(mix(-66, -92, crouch), -40, air), mix(mix(74, 84, crouch), -30, air)];
    shield = [mix(mix(40 - 14 * swing * walk, 50 - 36 * swing, run * walk) - breath, 20, crouch), mix(mix(-34, -70, crouch), -30, air)];
  }

  // He catches the Aegis.
  if (man.warrior.caught && !action && aegis) {
    const up = Math.min(1, man.warrior.caught / 0.2);
    shield = [mix(shield[0], -128, up), mix(shield[1], -20, up)];
  }
  // The hammer: he reaches his open hand to it as it comes, and its weight swings the arm
  // back when it lands there. A stroke begun at the catch starts from wherever that has got.
  const facing = man.facing < 0 ? -1 : 1;
  let calling = 0, catching = null;
  if (hammer && !dead && !trip) {
    const way = homing(man.warrior.thrown);
    if (way && !action) {
      const arm = armTo(comingFrom(man.warrior.thrown.x - man.x, man.warrior.thrown.y - man.drawY - HOME, facing));
      calling = ramp(way, 0, 0.16);
      sword = [mix(sword[0], arm, calling), mix(sword[1], -8, calling), mix(sword[2], arm + 180, calling)];
    } else if (man.warrior.caught && !man.warrior.thrown) {
      const length = man.warrior.great ? CATCH.great : CATCH.time;
      const u = 1 - man.warrior.caught / length;
      const aim = man.warrior.catchAim ?? [1, 0];
      catching = { u, ...catchOf(u, armTo(comingFrom(aim[0], aim[1], facing)), sword), back: Math.sign(aim[0]) || facing, great: man.warrior.great };
      sword = catching.sword;
      if (action) sword = [sword[0], sword[1], ((sword[2] + 180) % 360) - 180]; // (no second turn on the way into a stroke)
    }
  }

  // Taking it up, he raises it to the sky.
  if (man.warrior.raise > 0 && !action) {
    const up = Math.min(1, man.warrior.raise / 0.25, (1.3 - man.warrior.raise) / 0.25 + 0.2);
    sword = [mix(sword[0], -176, up), mix(sword[1], -8, up), mix(sword[2], 0, up)];
  }

  const carried = sword, free = shield; // how he holds them when he is not striking
  let spine = base.spine + (twins ? 9 : 0);
  let tilt = 0; // head thrown back in a war cry
  let weapon = "sword";
  let trail = null;
  let spin = 1; // -1 while his back is turned in a spinning slash
  let roll = 0; // degrees he has somersaulted

  // The trophy is carried until he throws it.
  if (man.warrior.trophy && !action) [sword, weapon] = [[CARRY[0] + 6 * swing * walk, CARRY[1], CARRY[2]], "trophy"];

  if (action?.name === "sword") {
    const move = SWORD[action.move];
    const t = Math.min(1, action.t / move.time);
    const rest = sword;
    const own = zeus && AXE_MOVES.includes(action.move);
    const lean = (at) => base.spine + LEAN[action.move](at);
    sword = along(move.keys, t, rest);
    spine = lean(t);
    if (move.off) {
      const [s, e, a] = along(move.off, t, [...shield, offAngle]);
      [shield, offAngle] = [[s, e], a];
    }

    if (action.move === "cyclone") {
      // the drill: pitched over, whirling round and round
      spin = t > 0.1 && t < 0.88 ? Math.cos(((t - 0.1) / 0.78) * Math.PI * 8) : 1;
      roll = 38 * ramp(t, 0.06, 0.2) * (1 - ramp(t, 0.82, 1));
    } else if (action.move === "whirl") spin = t > 0.2 && t < 0.82 ? Math.cos(((t - 0.2) / 0.62) * Math.PI * 2) : 1;
    else if (action.move === "spin") spin = t > 0.18 && t < 0.82 ? Math.cos(((t - 0.18) / 0.64) * Math.PI * 2) : 1;
    else if (action.move === "wheel") roll = 360 * ramp(t, 0.1, 0.8);
    else if (ULTIMATES.has(action.move) && !twins && !aegis) {
      // the shield stays square before him, towards the enemy, while he calls the power
      const up = ramp(t, 0.04, 0.14) * (1 - ramp(t, 0.9, 1));
      shield = [mix(shield[0], -66, up), mix(shield[1], -44, up)];
      offAngle = mix(offAngle, 40, up);
    } else if (own) {
      // both arms are the axe's own (below)
    } else if (twins || aegis) {
      // both arms are the move's own
    } else if (spear) shield = [mix(shield[0], -66, Math.sin(Math.PI * t)), mix(shield[1], -44, Math.sin(Math.PI * t))]; // the point goes out from behind it
    else shield = [mix(shield[0], -16, Math.sin(Math.PI * t) * 0.6 * (1 - block)), shield[1]]; // opens as he cuts

    if (!own && t > move.at - 0.04 && t < 0.86) {
      const samples = twins ? 14 : 7; // the twins swing fast: more points keep the curve round
      const past = Array.from({ length: samples }, (_, n) => Math.max(move.at - 0.08, t - 0.16 * (1 - n / (samples - 1))));
      const points = (reach) => past.map((at) => bladeAt(along(move.keys, at, rest), lean(at), reach));
      const straight = spear || action.move === "thrust" || action.move === "comet";
      const { length } = weaponOf(man.warrior);
      trail = { tips: points(length), middles: points(straight ? length - 14 : 42), strength: Math.min(1, (0.86 - t) / 0.2) };
      // The twins' are broad and bright, and grow hotter along the combo: white, gold, fire.
      if (twins && !ULTIMATES.has(action.move)) {
        const heat = action.move === "slice" ? "#dff6ff" : action.move === "cross" ? "#ffd23a" : "#ff6a1f";
        const full = man.warrior.storm >= STORM.steps; // the storm at its height: every stroke is fire
        const wide = full ? 1.6 : action.move === "slice" ? 1.2 : action.move === "cross" ? 1.35 : 1.45;
        trail = { tips: points(length * wide), middles: points(48), strength: trail.strength, color: full ? "#ff5a1f" : heat };
      }
      // and the other blade leaves its own
      if (move.off && !aegis) {
        const arm = (at) => along(move.off, at, [...shield, offAngle]);
        const other = (reach) => past.map((at) => bladeAt(arm(at), lean(at), reach));
        trail.second = { tips: other(trail.color ? length * 1.25 : length), middles: other(trail.color ? 48 : 42), color: trail.color };
      }
      // a spinning blade leaves a wide band level with his shoulders
      if (action.move === "spin" || action.move === "cyclone") {
        const tip = bladeAt(sword, spine, weaponOf(man.warrior).length);
        const band = (dy) => Array.from({ length: 7 }, (_, n) => ({ x: -tip.x + (tip.x * 2 * n) / 6, y: tip.y + dy * Math.sin((Math.PI * n) / 6) }));
        trail = { tips: band(action.move === "cyclone" ? 34 : 16), middles: band(-6), strength: 0.9, color: action.move === "cyclone" ? "#ff8a2a" : undefined };
      }
    }
  } else if (action?.name === "execute") {
    const { grab, pull, jump, chop, down, pose: stood, throw: hurl, time: all } = EXECUTE;
    // [time, shoulder, elbow, angle of what he holds]
    const keys = [
      [0, -24, -50, 56], [grab, -40, -8, 166], // down to the haft, its head in the earth
      [pull - 0.14, -52, -40, 150], [pull, -150, -30, 24], // strain, and it tears free
      [jump, -170, -55, -55], [jump + 0.4, -208, -30, -105], [chop - 0.14, -196, -22, -55], // high behind him
      [chop, -76, -6, 104], [down + 0.06, -34, -10, 150], [stood - 0.2, -34, -10, 150], // through, into the ground
      [stood + 0.15, -172, -8, 4], [hurl - 0.25, -168, -10, -8], // raised to the sky
      [hurl - 0.06, -205, -46, -105], [hurl + 0.08, -78, -4, 82], [all - 0.4, -70, -12, 90], [all, -6, -58, 58],
    ];
    const i = Math.max(1, keys.findIndex(([at]) => at >= action.t));
    const [a, b] = [keys[i - 1], keys[i]];
    const u = smooth(Math.min(1, Math.max(0, (action.t - a[0]) / (b[0] - a[0]))));
    sword = [1, 2, 3].map((n) => mix(a[n], b[n], u));
    const bend = (from, to, out, end) => ramp(action.t, from, to) * (1 - ramp(action.t, out, end));
    spine += 30 * bend(0.1, grab, grab + 0.15, pull) // stooping
      - 22 * bend(jump, jump + 0.4, chop - 0.2, chop) // arched at the top of the leap
      + 38 * bend(chop - 0.16, chop, stood - 0.2, stood) // doubled over the blow
      - 12 * bend(stood - 0.1, stood + 0.2, hurl - 0.25, hurl - 0.1) // chest out
      - 20 * bend(hurl - 0.3, hurl - 0.06, hurl - 0.05, hurl + 0.08) + 26 * bend(hurl - 0.04, hurl + 0.12, all - 0.6, all - 0.2);
    weapon = action.t < grab ? "none" : action.t < hurl + 0.04 ? "axe" : action.t < all - 0.35 ? "none" : "sword";
  } else if (action?.name === "impale") {
    const { arm, bend } = armOf(action.t, action.fromBody);
    [sword, spine, weapon] = [arm, spine + bend, heldAt(action.t)];
  } else if (action?.name === "hurl") {
    const { arm, bend, held } = hurlOf(action.t);
    [sword, spine, weapon] = [arm, spine + bend, held];
  } else if (action?.name === "javelin") {
    // Sheathe, draw a javelin over the shoulder, throw, and take up the sword again.
    const t = Math.min(1, action.t / EQUIPMENT.javelin.time);
    sword = along(THROW, t, sword);
    const push = Math.sin(Math.PI * t) * (1 - block);
    shield = [mix(shield[0], -84, push), mix(shield[1], -28, push)];
    weapon = t < 0.18 ? "none" : t < EQUIPMENT.javelin.release ? "javelin" : t < 0.8 ? "none" : "sword";
  } else if (action?.name === "taunt") {
    // Beats his sword on his shield three times, then raises it and roars.
    const t = Math.min(1, action.t / TAUNT.time);
    const beat = Math.max(...TAUNT.taps.map((at) => Math.max(0, 1 - Math.abs(t - at) / 0.06)));
    const ready = ramp(t, 0, 0.07) * (1 - ramp(t, 0.46, 0.56));
    const cry = ramp(t, 0.46, 0.58) * (1 - ramp(t, 0.86, 1));
    const hold = [mix(-6, -40, beat), mix(-104, -74, beat), mix(16, 58, beat)];
    sword = sword.map((v, n) => mix(mix(v, hold[n], ready), [-188, -8, -8][n], cry));
    shield = [mix(mix(shield[0], -52, ready), -74, cry), mix(mix(shield[1], -62, ready), -30, cry)];
    spine -= 9 * cry;
    tilt = -18 * cry;
  }

  // The Axe of Zeus: its strokes, and the moment after one, are swung in both hands.
  let short = 1, hop = 0, low = 0, slung = false, guard = block;
  const axeLegs = {};
  if (zeus && !dead && !trip && !man.warrior.knock && !man.warrior.thrown && !man.warrior.step && has("sword")) {
    const rest = [carried, free];
    const swung = axeFigure(man.warrior, ...rest);
    // (a shield raised is on his arm that very moment, and the axe goes on in one hand)
    const raised = has("shield") && man.warrior.block > 0.02;
    if (swung) {
      const back = (action ? spine - (LEAN[action.move]?.(Math.min(1, action.t / SWORD[action.move].time)) ?? 0) : spine);
      spine = back + swung.lean;
      sword = [...axeArm(swung.near), swung.angle];
      shield = raised ? [-64, -46] : axeArm(swung.far);
      if (raised) guard = 1;
      slung = !raised && swung.two >= 0.5 && has("shield");
      [short, hop, low, spin, roll] = [swung.len, swung.hop, swung.low, swung.spin, swung.roll];
      Object.assign(axeLegs, legsOf(base, man.height ?? STAND, swung));
      weapon = "sword";
      trail = action ? wakeOf(man.warrior, ...rest, back, weaponOf(man.warrior).length) : null;
    }
  } else if (zeus && action?.move === "olympian" && action.from) {
    const held = axeFigure({ last: action.from.move, since: action.from.since }, carried, free);
    const w = 1 - ramp(action.t, 0, 0.16);
    if (held && w > 0) sword = [...axeArm(held.near), held.angle].map((v, n) => mix(sword[n], v, w));
  }

  // Falling with a jump attack ready: he leans into the dive, legs trailing and working, the
  // more the longer the fall, and comes out of it as he lands.
  const legs = {};
  let plunging = 0;
  if (action?.hang) {
    const t = action.t / SWORD[action.move].time;
    const into = (1 - Math.exp(-6 * action.hang)) * (action.struck ? 1 - ramp(t, PLUNGE[action.move], PLUNGE[action.move] + 0.14) : 1);
    const beat = Math.sin(action.hang * 13);
    spine += (11 + 3 * beat) * into;
    for (const [side, hip, knee, way] of [["right", -34, 74, 1], ["left", 30, 40, -1]]) {
      const h = mix(base[`${side}Hip`], hip + 9 * beat * way, into), k = mix(base[`${side}Knee`], knee - 10 * beat * way, into);
      Object.assign(legs, { [`${side}Hip`]: h, [`${side}Knee`]: k, [`${side}Ankle`]: -90 - h - k + 14 * into });
    }
    if (!action.struck) trail = null; // (a wake that stands still is no wake)
    plunging = into;
  }
  // the catch drives him back: braced, knees giving, and his feet slide
  let slide = 0;
  if (catching) {
    const heavy = catching.great ? 1.5 : 1;
    const still = (1 - walk) * (1 - crouch) * (1 - air);
    spine -= 13 * heavy * catching.lean;
    const brace = catching.lean * still;
    for (const [side, hip, knee] of [["right", -34, 30], ["left", 30, 14]]) {
      const h = mix(base[`${side}Hip`], hip, brace), k = mix(base[`${side}Knee`], knee, brace);
      Object.assign(legs, { [`${side}Hip`]: h, [`${side}Knee`]: k, [`${side}Ankle`]: mix(base[`${side}Ankle`], -90 - h - k, brace) });
    }
    // (only the picture moves: his place on the road is not touched)
    slide = -catching.back * 30 * heavy * catching.slide * (1 - 0.6 * walk) * (action ? 1 - ramp(action.t, 0, 0.14) : 1);
  }
  // With the spear the whole body strikes: he coils over the back foot, then steps deep, the
  // hips and shoulders turning, the back leg driving, the cloak snapping out behind.
  let sink = catching ? 5 * catching.lean : low, twist = 0, snap = plunging; // (the cloak streams)
  const stabbing = spear && ["jab", "drive", "pierce", "joust"].includes(action?.move);
  const cutting = twins && ["slice", "cross", "flurry"].includes(action?.move);
  if (action?.name === "sword" && (stabbing || cutting) && !air) {
    const { time, at } = SWORD[action.move];
    const t = Math.min(1, action.t / time);
    const hit = action.move === "joust" ? 0.76 : action.move === "flurry" ? 0.68 : at; // the run ends in the slam
    const coil = action.move === "joust" || action.move === "slice" || action.move === "cross" ? 0
      : ramp(t, action.move === "flurry" ? 0.4 : 0, hit - 0.1) * (1 - ramp(t, hit - 0.08, hit + 0.04));
    const lunge = ramp(t, hit - 0.08, hit + 0.08) * (1 - ramp(t, 0.82, 1));
    const deep = { jab: 0.8, drive: 0.9, pierce: 1.15, joust: 0.9, slice: 0.55, cross: 0.65, flurry: 1.1 }[action.move];
    // (the flurry is a step of its own, before the great one)
    const step = lunge * deep + (action.move === "flurry" ? 0.55 * ramp(t, 0.02, 0.12) * (1 - ramp(t, 0.36, 0.46)) : 0);
    const leg = (side, hip, knee, toe) => {
      const h = mix(mix(base[`${side}Hip`], side === "right" ? -14 : 8, coil), hip, step);
      const k = mix(mix(base[`${side}Knee`], side === "right" ? 24 : 50, coil), knee, step);
      Object.assign(legs, { [`${side}Hip`]: h, [`${side}Knee`]: k, [`${side}Ankle`]: -90 - h - k + toe * step });
    };
    leg("right", -56, 62, 0);
    leg("left", 44, 6, 26);
    sink = 10 * coil + 22 * step;
    twist = coil;
    snap = lunge;
    spine -= 10 * coil;
    if (spear) shield = [mix(mix(shield[0], -82, coil), 26, step * 0.8), mix(mix(shield[1], -40, coil), -84, step * 0.8)]; // shoulders turn
  }
  // The quick step back: weight thrown onto the rear foot, blades left out in front.
  if (man.warrior.step) {
    const back = Math.sin((Math.PI * man.warrior.step.t) / STEP.time);
    spine -= 30 * back;
    sword = [mix(sword[0], -72, back), mix(sword[1], -30, back), mix(sword[2], 60, back)];
    shield = [mix(shield[0], -50, back), mix(shield[1], -50, back)];
    offAngle = mix(offAngle, 40, back);
  }
  // Wrath of Olympus: up off the ground, knees drawn under him, and down again. The spear is
  // out of his hand from the throw until he takes it up.
  let thrownAway = false;
  if (action?.name === "sword" && action.move === "wrath") {
    const t = Math.min(1, action.t / SWORD.wrath.time);
    const high = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.12) / 0.52)));
    sink = -175 * high;
    snap = high;
    for (const [side, hip, knee] of [["right", -68, 96], ["left", 20, 84]]) {
      const h = mix(base[`${side}Hip`], hip, high), k = mix(base[`${side}Knee`], knee, high);
      Object.assign(legs, { [`${side}Hip`]: h, [`${side}Knee`]: k, [`${side}Ankle`]: -90 - h - k });
    }
    thrownAway = t > 0.38 && t < 0.82;
  }
  // The boot: knee up, drive the heel through, and back.
  if (action?.name === "kick") {
    const up = ramp(action.t, 0, 0.1) * (1 - ramp(action.t, 0.3, 0.45));
    const out = ramp(action.t, 0.09, 0.16) * (1 - ramp(action.t, 0.26, 0.36));
    legs.rightHip = mix(base.rightHip, mix(-74, -92, out), up);
    legs.rightKnee = mix(base.rightKnee, mix(112, 6, out), up);
    legs.rightAnkle = mix(base.rightAnkle, -88, up);
    spine -= 16 * up;
    sword = [mix(sword[0], 34, up), mix(sword[1], -60, up), sword[2]];
  }
  // His helmet knocked off: he shakes his fist and will not have it.
  if (man.warrior.annoyed > 0 && !action && !trip && !dead) {
    const cross = ramp(man.warrior.annoyed, 0, 0.3);
    const shake = Math.sin(time * 26);
    sword = [mix(sword[0], -128 + 16 * shake, cross), mix(sword[1], -62 - 14 * shake, cross), mix(sword[2], 10, cross)];
    spine += 9 * cross;
    tilt = -10 * cross + 6 * shake * cross;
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

  if (hurt) {
    // Rocked back by a blow.
    spine -= 20 * Math.sin((Math.PI * hurt) / 0.35);
  }
  if (dead) {
    // Down on hands and knees, beaten.
    spine = 180 + 80;
    sword = [-34, -46, 96];
    shield = [-18, -52];
    trail = null;
  }

  const pose = {
    ...base,
    spine,
    head: base.head - (spine - base.spine) * 0.4 + tilt, // keeps his eyes up as he pitches over
    rightShoulder: sword[0] - spine, rightElbow: sword[1],
    leftShoulder: shield[0] - spine, leftElbow: shield[1],
    ...legs,
    ...axeLegs,
  };
  if (weapon === "sword" && !has("sword")) [weapon, trail] = ["none", null];
  if (man.warrior.thrown && weapon === "sword" && !aegis) [weapon, trail] = ["none", null];
  if (aegis) trail = null;
  if (["fling", "punch", "forge"].includes(action?.move)) trail = null;
  // (the Aegis out of his hand, the arm is bare)
  const bare = aegis && Boolean(man.warrior.thrown);
  if (thrownAway) [weapon, trail] = ["none", null];
  const worn = { sword: has("sword"), shield: has("shield") && !twins && !bare && !slung, slung, helmet: has("helmet"), case: has("case") };
  // While a javelin is in his hand it is no longer in the case.
  // the other blade: not while that hand is at the axe or the javelin, nor when both are lost
  const off = twins && has("sword") && !dead && !["execute", "impale", "hurl", "javelin"].includes(action?.name) && !man.warrior.trophy ? offAngle : null;
  return { pose, gear: { calling, catching, slide, suit: man.warrior.suit, lite: man.lite, calm: man.calm, aegis, sink, twist, snap, off, heat: twins ? man.warrior.storm : 0, arm: man.warrior.weapon, weapon, angle: sword[2], trail, block: guard, short, hop, worn, glow, spin, roll,
    // in the great moments the shield is drawn in front of him, never lost behind his back
    front: (action?.name === "sword" && ULTIMATES.has(action.move)) || action?.name === "execute" || action?.name === "impale", wear: strength <= 30 ? 2 : strength <= 60 ? 1 : 0, ready: fury >= FURY_NEEDS, javelins: weapon === "javelin" ? Math.max(0, javelins - 1) : javelins } };
}
