// The Spartan's own rules, run every frame: power and running, striking, throwing,
// javelins in flight, tripping, and losing and regaining his equipment.
import { HEALTH, NEW_SHIELD_AFTER, SHIELD } from "../enemies/types";
import { KICK } from "../enemies/antics";
import { HURL, IMPALE } from "./impale";
import { ZEUS } from "./zeus";
import { ceiling, PIT, surface } from "../level";
import { AXE_MOVES, SETTLE } from "./axe";
import { HANG_MOST, PLUNGE, CHAIN_WINDOW, chooseStrike, EXECUTE, IMPACT_LASTS, FURY_NEEDS, SWORD, TAUNT, ULTIMATES, WHEEL_LEAP, SCENES } from "./combos";
import { drop, updateDrops } from "./drops";
import { GUARD, STEP, STORM, weaponOf } from "./weapons";
import { EQUIPMENT } from "./equipment";
import { KNOCK } from "./knock";
import { stoneHit, tripOver, TRIPS } from "./trips";

export const RUN_SPEED = 370;
export const MARCH = 1.08; // how much brisker he walks than the other heroes

export const WARRIOR = {
  power: 0, run: 0, action: null, block: 0, chain: 0, since: 9, fury: 0, idle: 0, down: false, queued: false, leap: 0, impact: null, javelins: EQUIPMENT.javelin.carry, refill: 0, flying: [],
  health: HEALTH, shield: SHIELD, rest: 0, felt: HEALTH, mending: false, hurt: 0, blocked: 0, dead: false,
  weapon: "sword", taking: null, took: false, found: null, step: null, stepWait: 0, guardDown: false, spark: 0, guardAge: 9, guardRest: 0, storm: 0, stormFor: 0, unguarded: 0, thrown: null, throwWait: 0, caught: 0, raise: 0, calling: false, answered: 0, at: 0, canSkip: false,
  trip: null, spent: [], dropped: [], pickup: 0, glow: 0, lastX: null, boot: false, annoyed: 0, knock: null,
};

export const hasItem = (warrior, kind) => !warrior.dropped.some((d) => d.kind === kind);

const smooth = (t) => t * t * (3 - 2 * t);

// keys: what is held. Returns the warrior a moment later.
export function updateWarrior(warrior, keys, dt, { x, y, facing, crouch, grounded }) {
  let { power, action, block, chain, since, fury, idle, down, queued, impact, javelins, refill, flying, trip, spent, dropped, pickup, glow, lastX, boot, annoyed, knock, step, stepWait, guardDown, spark, guardAge, guardRest, storm, stormFor, last } = warrior;
  const spear = EQUIPMENT.javelin;
  const dir = facing < 0 ? -1 : 1;
  // (with the twin blades he carries no shield, so no stone can take it from him)
  const has = (kind) => !dropped.some((d) => d.kind === kind) && !(kind === "shield" && weaponOf(warrior).noShield);
  const { aegis, throws } = weaponOf(warrior);

  // A stone underfoot.
  if (trip) {
    trip = { ...trip, t: trip.t + dt };
    if (trip.t >= TRIPS[trip.kind]) trip = null;
    // (no stone can trip him in the middle of finishing a boss, or of a full power)
  } else if (!knock && !SCENES.has(action?.name) && !(action?.name === "sword" && ULTIMATES.has(action.move)) && grounded && crouch < 0.5 && lastX !== null) {
    const stone = stoneHit(lastX, x, spent);
    if (stone) {
      spent = [...spent.slice(-40), stone.id]; // each stone catches him only once
      const hit = tripOver(warrior.run > 0.5, // (and what is in the air is not in his hand to be lost)
        (kind) => has(kind) && !(warrior.thrown && kind === "sword") && !(aegis && kind !== "helmet" && kind !== "case"));
      if (hit) {
        trip = { kind: hit.kind, t: 0, running: warrior.run > 0.5 };
        action = null;
        // (his hand's slot is called "sword", whichever weapon is in it)
        dropped = [...dropped, ...hit.lost.map((kind) => ({ ...drop(kind, { x, y, dir: Math.sign(x - lastX) }), weapon: warrior.weapon }))];
      }
    }
  }
  lastX = x;

  // A fresh press of the sword is remembered until he can act on it.
  const pressed = keys.has("Strike") && !down;
  down = keys.has("Strike");
  if (pressed) queued = true;
  const booted = keys.has("Kick") && !boot;
  boot = keys.has("Kick");
  annoyed = Math.max(0, annoyed - dt);
  // thrown or driven back by a great blow
  if (knock) {
    // caught in mid jump he only reels, and goes down once his feet are on the ground
    const early = KNOCK[knock.kind].time * 0.1;
    knock = { ...knock, t: !grounded && knock.t <= early ? Math.min(knock.t + dt, early) : knock.t + dt };
    if (knock.t >= KNOCK[knock.kind].time) knock = null;
  }
  if (knock) [action, queued, trip] = [null, false, null];
  let leap = 0;
  let { thrown, throwWait, caught } = warrior;
  throwWait = Math.max(0, throwWait - dt);
  caught = Math.max(0, caught - dt);
  const raise = Math.max(0, warrior.raise - dt);
  // With no shield, a press of Shield is a quick step back, out of a plain stroke too.
  const guardPressed = keys.has("Block") && !guardDown;
  guardDown = keys.has("Block");
  stepWait = Math.max(0, stepWait - dt);
  // how long since the shield was freshly raised (see GUARD)
  guardAge += dt;
  guardRest = Math.max(0, guardRest - dt);
  if (guardPressed) [guardAge, guardRest] = [guardRest ? GUARD.fresh : 0, GUARD.rest];
  // the storm of the twin blades dies down when nothing is cut (it waits out an ultimate)
  if (storm && !ULTIMATES.has(action?.move) && (stormFor -= dt) <= 0) storm = 0;
  if (step) step = step.t + dt < STEP.time ? { t: step.t + dt } : null;
  if (guardPressed && weaponOf(warrior).noShield && !stepWait && grounded && !warrior.dead && !trip && !knock && (!action || (action.name === "sword" && !ULTIMATES.has(action.move)))) {
    [step, stepWait, action, queued] = [{ t: 0 }, STEP.wait, null, false];
  }
  if (knock || trip) step = null;
  if (knock || trip || (action && action.name !== "sword")) last = null;
  impact = impact && impact.t < IMPACT_LASTS ? { ...impact, t: impact.t + dt } : null;

  // Left alone for a while he beats his shield and roars. Any key ends it.
  const still = !warrior.trophy && !keys.size && !warrior.dead && !warrior.foesNear && grounded && !trip && (!action || action.name === "taunt");
  idle = still ? idle + dt : 0;
  if (action?.name === "taunt" && !still) action = null;
  else if (!action && idle > TAUNT.after && has("sword") && !aegis) [action, idle] = [{ name: "taunt", t: 0 }, -TAUNT.time];

  // Lost things fly, lie, and come back to him.
  const found = updateDrops(dropped, dt, { x, y, grounded, busy: Boolean(trip) || warrior.dead });
  dropped = found.left;
  let { shield } = warrior;
  for (const { how, broken } of found.regained) {
    if (broken) shield = SHIELD; // a new one in place of the broken
    if (how === "picked") pickup = 0.35;
    glow = 0.6;
  }
  pickup = Math.max(0, pickup - dt);
  glow = Math.max(0, glow - dt);

  // Power builds while held and drains when let go. Walking becomes running in between.
  power = Math.min(1, Math.max(0, power + dt * (keys.has("Power") && !trip ? 2.4 : trip ? -3 : -0.7)));
  // The shield comes forward when D is held, whatever else he is doing, and on its own when he sits.
  const guard = !warrior.dead && has("shield") && !(aegis && thrown) && trip?.kind !== "fall" && (!knock || knock.kind === "slide") && (keys.has("Block") || keys.has("ArrowDown") || crouch > 0.5);
  block += ((guard ? 1 : 0) - block) * (1 - Math.exp(-18 * dt));
  const run = smooth(Math.min(1, Math.max(0, (power - 0.3) / 0.45))) * (1 - crouch) * (1 - 0.85 * block);

  if (!action && knock) since += dt;
  else if (!action) {
    since += dt;
    if (since > CHAIN_WINDOW) {
      chain = 0;
      if (fury < FURY_NEEDS) fury = 0; // too slow: the count starts again
    }
    if (trip) queued = false;
    // With the trophy in his hand, any attack throws it; so does a crowd coming on.
    else if (warrior.trophy && (queued || keys.has("Throw") || warrior.hurlNow)) {
      action = { name: "hurl", t: 0 };
      queued = false;
    }
    else if (booted && grounded && crouch < 0.5) action = { name: "kick", t: 0 };
    // (he finishes a boss with the boss's own axe, so then he needs no sword of his own)
    else if ((queued || down) && (has("sword") || warrior.canExecute)) {
      const weapon = weaponOf(warrior);
      // with the weapon away he has his fist (and his fury waits for its return)
      const move = thrown ? "punch" : chooseStrike({ fury, grounded, running: warrior.run > 0.5, chain, foes: warrior.foesNear || 0, weapon });
      // (the axe goes on from where the last stroke left it)
      action = { name: "sword", move, t: 0, struck: false, from: last && since < SETTLE.time ? { move: last, since } : null };
      [queued, last] = [false, null];
      [chain, since] = [weapon.chain.includes(move) ? chain + 1 : 0, 0];
      // a light weapon needs more strokes to earn each step of it
      spark += thrown ? 0 : weapon.fury ?? 1;
      fury = ULTIMATES.has(move) ? 0 : Math.min(FURY_NEEDS, fury + Math.floor(spark));
      spark %= 1;
    }
    // a weapon that can be thrown is thrown instead of a javelin
    else if (keys.has("Throw") && weaponOf(warrior).throws && !warrior.canImpale) {
      if (has("sword") && !thrown && !throwWait && !warrior.dead) action = { name: "sword", move: throws.move, t: 0, struck: false };
    } else if (keys.has("Throw") && ((has("case") && javelins > 0) || warrior.canImpale)) action = { name: "javelin", t: 0 };
  } else {
    const time = action.name === "sword" ? SWORD[action.move].time : action.name === "taunt" ? TAUNT.time : action.name === "execute" ? EXECUTE.time : action.name === "impale" ? IMPALE.time : action.name === "hurl" ? HURL.time : action.name === "zeus" ? ZEUS.time : action.name === "kick" ? KICK.time : spear.time;
    const before = action.t / time;
    const quick = action.name === "sword" && !ULTIMATES.has(action.move) ? 1 + storm * STORM.quicker : 1;
    action = { ...action, t: action.t + dt * quick };
    if (action.name === "zeus") queued = false;
    // a jump attack waits, ready, until he is down
    const plunge = action.name === "sword" && !action.struck && !warrior.dead ? PLUNGE[action.move] : undefined;
    if (plunge && !grounded && action.t > plunge * time && (action.hang ?? 0) < HANG_MOST) action = { ...action, t: plunge * time, hang: (action.hang ?? 0) + dt };
    // once he has seen it, a second press goes straight to the end of the sky finisher
    if (action.name === "zeus" && pressed && warrior.canSkip && action.t > 0.3 && action.t < ZEUS.falls) action = { ...action, t: ZEUS.falls };
    const after = action.t / time;
    if (action.name === "javelin" && before < spear.release && after >= spear.release) {
      javelins -= 1;
      flying = [...flying.slice(-7), { id: performance.now(), x: x + dir * 34, y: y + 150, vx: dir * (spear.speed + warrior.run * 220), vy: spear.loft, stuck: 0 }];
    }
    const full = ULTIMATES.has(action.move);
    if (throws && (action.move === throws.move || action.move === weaponOf(warrior).ultimate) && !thrown && before < SWORD[action.move].at && after >= SWORD[action.move].at) {
      const from = { x: x + dir * 30, y: y + (aegis ? 112 : 150) };
      thrown = { kind: warrior.weapon, phase: full ? "storm" : aegis ? "bounce" : "out", x: from.x, y: from.y, start: from, from: y + 112, dir, t: 0, gone: 0, met: [], back: [] };
      if (!full) throwWait = throws.wait;
    }
    if (action.move === "wheel" && grounded && before < 0.06 && after >= 0.06) leap = WHEEL_LEAP;
    // A dive ends in a blow to the ground.
    if (plunge && grounded && after >= 0.3) {
      action = { ...action, struck: true, down: action.t };
      impact = { x: x + dir * 62, y, t: 0, big: action.move === "meteor" || action.move === "smite" };
    }
    // a stroke of several cuts stays one frame past its end, so that none is lost with it
    // (a full power that throws his weapon lasts until it is home again)
    if (after >= 1 && !(SWORD[action.move]?.cuts && before < 1) && !(full && thrown?.phase === "storm") && !(action.move === "olympian" && warrior.calling)) {
      last = weaponOf(warrior).sky && AXE_MOVES.includes(action.move) ? action.move : null;
      action = null;
    }
  }

  // The case on his back fills up again, one javelin at a time.
  refill = has("case") && javelins < spear.carry ? refill + dt : 0;
  if (refill >= spear.refill) [javelins, refill] = [javelins + 1, 0];

  flying = flying
    .map((j) => {
      if (j.stuck) return { ...j, stuck: j.stuck + dt };
      const vy = j.vy - spear.weight * dt;
      const next = { ...j, x: j.x + j.vx * dt, y: j.y + vy * dt, vy };
      // The point is what strikes: ground, wood, stone or a hanging barrier.
      const tip = next.x + Math.sign(next.vx) * 40;
      const hit = surface(tip) > PIT && (next.y <= surface(tip) + 4 || next.y >= ceiling(tip));
      return hit ? { ...next, stuck: dt } : next;
    })
    .filter((j) => {
      // Walk up to a javelin that has landed to take it back.
      const tip = j.x + Math.sign(j.vx) * 30;
      if (j.stuck > 0.4 && grounded && has("case") && javelins < spear.carry && Math.abs(tip - x) < 44 && Math.abs(j.y - y) < 90) {
        javelins += 1;
        pickup = 0.3;
        return false;
      }
      return j.stuck < 9 && j.y > -150;
    });

  return { ...warrior, shield, power, run, action, block, chain, since, fury, idle, down, queued, leap, impact, javelins, refill, flying, trip, spent, dropped, pickup, glow, lastX, boot, annoyed, knock, step, stepWait, guardDown, spark, guardAge, guardRest, storm, stormFor, thrown, throwWait, caught, raise, last, at: x };
}
