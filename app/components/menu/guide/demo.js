// Plays one lesson: a small stage run by the game's own rules, on a flat, empty stretch of
// road, with the buttons pressed for you. No drawing here (see Guide.js).
import { BATTLE, updateBattle } from "../../enemies/battle";
import { ENEMIES } from "../../enemies/types";
import { surface } from "../../level";
import { GAIT, mix } from "../../pose";
import { world } from "../../random";
import { EXECUTE, leapOf } from "../../spartan/combos";
import { updateWarrior, WARRIOR } from "../../spartan/controller";
import { worn } from "../../coins/purse";
import { distanceOf, IMPALE, riseOf, stoopOf } from "../../spartan/impale";
import { knockSpeed } from "../../spartan/knock";
import { stonesBetween } from "../../spartan/stones";

const JUMP_SPEED = 540, GRAVITY = 1500, SPEED = 130;
const ease = (value, target, rate, dt) => value + (target - value) * (1 - Math.exp(-rate * dt));

// The longest flat, empty stretch of road there is: in the world of this seed, nothing is
// built on it or hung over it from 260 behind to 660 ahead.
const ROAD = { seed: 56, x: 21650 };

export function createDemo(kind, lesson) {
  world.seed = ROAD.seed;
  const start = ROAD.x;
  const y = surface(start);
  // the little stones of the road are swept away
  const swept = stonesBetween(start - 700, start + 1000);
  const war = { ...BATTLE, foes: [], blood: [], stains: [], debris: [], waves: [], dents: [], broken: swept, spears: [], practice: kind, wait: 0 };
  let warrior = { ...WARRIOR, spent: swept.map((s) => s.id), suit: worn() };
  updateBattle(war, warrior, 1 / 60, { x: start, y, facing: 1, viewWidth: 1200 });
  const foe = war.foes[0];
  Object.assign(war, { wait: 99, nextBoss: Infinity });
  Object.assign(foe, {
    x: start + lesson.gap, y, dir: -1, t: 0, hit: false, special: 99, rest: 99, swings: 0, shown: null, walk: 0,
    state: lesson.attack ? "windup" : "stand", attack: lesson.attack === "slash" ? "cleave" : lesson.attack ?? "cleave",
  });
  // a finishing lesson begins with them all but beaten, and lets them fall
  if (lesson.kneel || lesson.weak) war.practice = null;
  if (lesson.weak) Object.assign(foe, { health: foe.full * (ENEMIES[kind].finishAt ?? 0.15) + 1, enraged: true });
  if (lesson.kneel) Object.assign(foe, { health: foe.full * ENEMIES[kind].finishAt, state: "yield", yieldBy: lesson.kneel });

  let man = { x: start, y, drawY: y, vy: 0, grounded: true, walk: 0, crouch: 0, air: 0, cycle: 0, time: 0, dir: 1, facing: 1, run: 0, pace: 0, warrior, war };
  let t = 0, jumped = false;
  const held = new Set();

  function step(dt) {
    let { x, y: at, vy, grounded, walk, crouch, air, cycle, time, dir } = man;
    t += dt;
    time += dt;
    held.clear();
    for (const key of lesson.keys?.(t) ?? []) held.add(key);
    const sitting = held.has("ArrowDown");

    warrior = updateWarrior(warrior, held, dt, { x, y: at, facing: man.facing, crouch, grounded });
    const action = warrior.action;
    const executing = action?.name === "execute", impaling = action?.name === "impale";
    let move = executing || impaling || warrior.knock || action?.name === "kick" ? 0 : lesson.walk?.(t) ?? 0;
    // the finishing blows are walked up to first
    if (lesson.weak && !action && war.foes[0]?.state === "yield" && war.foes[0].x - x > IMPALE.reach - 40) move = 1;
    if (executing || impaling) dir = action.dir;
    else if (move && !held.has("Block")) dir = move;
    else dir = Math.sign((war.foes[0]?.x ?? x + 1) - x) || dir;

    const before = x;
    if (move) x += move * SPEED * dt;
    const { knock } = warrior;
    if (knock?.kind === "held") x += (knock.at - x) * (1 - Math.exp(-14 * dt));
    else if (knock) x += knock.dir * knockSpeed(knock) * dt;
    if (executing) {
      const { u } = leapOf(action.t);
      x = u > 0 ? action.stand - action.dir * (EXECUTE.strike - EXECUTE.stand) * u : ease(x, action.stand, 14, dt);
    }
    if (impaling) {
      const mark = action.at - action.dir * distanceOf(action.t);
      x = action.t > IMPALE.jump ? mark : ease(x, mark, 14, dt);
    }

    const floor = surface(x);
    if (lesson.jump && !jumped && t >= lesson.jump) [jumped, vy, grounded] = [true, JUMP_SPEED, false];
    if (executing && action.t >= EXECUTE.jump && action.t < EXECUTE.down + 0.1) {
      const { height } = leapOf(action.t);
      [at, vy, grounded] = [floor + height, 0, height <= 2];
    } else if (impaling && action.t >= IMPALE.jump && action.t < IMPALE.down + 0.1) {
      const height = riseOf(action.t);
      [at, vy, grounded] = [floor + height, 0, height <= 2];
    } else if (!grounded) {
      vy -= GRAVITY * dt;
      at += vy * dt;
      if (at <= floor) [at, vy, grounded] = [floor, 0, true];
    } else at = floor;

    // step as far as the body travels, so that the feet never skate
    const stride = mix(GAIT.walk.stride, GAIT.crouch.stride, crouch);
    const stance = mix(GAIT.walk.stance, GAIT.crouch.stance, crouch);
    if (grounded) cycle = (cycle + (((x - before) * dir < 0 ? -1 : 1) * Math.abs(x - before)) / ((stride / stance) * 0.75) + 1) % 1;
    walk = ease(walk, grounded && !executing && !impaling ? Math.min(1, Math.abs(x - before) / dt / (SPEED * 0.7)) : 0, 14, dt);
    const stooping = executing ? (action.t < EXECUTE.jump ? 0.8 : 0) : impaling ? stoopOf(action.t) : 0;
    crouch = ease(crouch, Math.max(sitting ? 1 : 0, stooping), 13, dt);
    air = ease(air, grounded ? 0 : 1, 12, dt);
    const facing = ease(man.facing, dir, 30, dt);

    Object.assign(war, { waves: [...war.waves], foes: war.foes.map((f) => ({ ...f })) });
    warrior = { ...warrior };
    updateBattle(war, warrior, dt, { x, y: at, facing: dir, viewWidth: 1200, crouch });
    // the lesson is in the dodging: nothing is taken from anyone
    Object.assign(warrior, { health: 100, shield: 100 });
    man = { x, y: at, drawY: at, vy, grounded, walk, crouch, air, cycle, time, dir, facing, run: 0, pace: walk, warrior, war };
    return { move, keys: [...held], jumping: !grounded && jumped };
  }

  // the man as scene/compose.js wants him
  const scene = (camera) => ({ ...man, camera, zoom: 1, lift: 0, slope: 0, lite: true, feet: { right: man.drawY, left: man.drawY } });
  return { step, scene, start, ground: y, get man() { return man; }, get time() { return t; } };
}
