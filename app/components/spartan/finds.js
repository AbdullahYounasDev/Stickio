// Weapons found on the journey: when an enemy lets one fall, where it lands, and how he takes it.
import { ceiling, surface, terrain } from "../level";
import { ENEMIES, SHIELD } from "../enemies/types";
import { stonesBetween } from "./stones";
import { SCENES } from "./combos";
import { FOUND, weaponOf } from "./weapons";

export const TAKING = 0.5; // how long Sit is held over it
const CHANCE = 1 / 6;
const SURE = 2; // the enemy of this number always lets one go
const NEAR = 44; // how close he must stand
const GRAVITY = 900;

// Open ground, level or gently sloping: nothing lying on it or hung over it, no ledge and
// no stone. So a weapon is never inside anything.
export const clear = (x) => {
  const y = terrain(x);
  return [-48, -24, 0, 24, 48].every((d) => surface(x + d) === terrain(x + d) && Math.abs(terrain(x + d) - y) < 24 && ceiling(x + d) === Infinity) && !stonesBetween(x - 55, x + 55).length;
};

// The nearest clear spot to x.
export function landing(x) {
  for (let n = 0; n < 80; n++) {
    for (const at of [x + n * 25, x - n * 25]) if (clear(at)) return at;
  }
  return x;
}

const lie = (war, weapon, x, height = 0) => ({ id: war.next++, weapon, x, y: terrain(x) + height, vy: 0, t: 0 });

const AWAY = 120, ASIDE = 180; // what a Warlord leaves lands this far off, at least and by choice

// A clear spot a few steps from him, on the far side from the fallen man if there is one.
export function aside(x, fallen) {
  const side = Math.sign(x - fallen) || 1;
  for (let more = 0; more < 600; more += 30) {
    for (const way of [side, -side]) {
      const at = x + way * (ASIDE + more);
      if (clear(at)) return at;
    }
  }
  return x + side * ASIDE;
}

// Those beaten this frame, and what falls from them. fallen: the enemies, in order.
export function dropFinds(war, warrior, fallen, count) {
  let kills = count; // how many had been beaten before them
  for (const foe of fallen) {
    kills += 1;
    const sure = kills === SURE || Boolean(ENEMIES[foe.kind].tough);
    const tough = Boolean(ENEMIES[foe.kind].tough);
    const held = (kind) => warrior.weapon === kind || war.gear.some((g) => g.weapon === kind) || war.owed?.some((o) => o.weapon === kind);
    // the Axe of Zeus: the first Warlord he beats always leaves it, later ones one in three
    if (tough) {
      war.warlords = (war.warlords ?? 0) + 1;
      if (!held("zeus") && (war.warlords === 1 || Math.random() < 1 / 3)) {
        war.owed = [...(war.owed ?? []), { weapon: "zeus", x: foe.x }];
        continue;
      }
    }
    if (!sure && (kills < SURE || Math.random() >= CHANCE)) continue;
    const choice = FOUND.filter((kind) => !held(kind));
    if (!choice.length) continue;
    const weapon = choice[Math.floor(Math.random() * choice.length)];
    if (tough) war.owed = [...(war.owed ?? []), { weapon, x: foe.x }];
    else war.gear = [...war.gear, lie(war, weapon, landing(foe.x), 190)];
  }
}

// One frame: they fall, lie, and are taken by one who sits over them.
export function updateFinds(war, warrior, dt, { x, y, crouch }) {
  // what a Warlord owes him falls when the final blow is over, a few steps off
  if (war.owed?.length && !SCENES.has(warrior.action?.name)) {
    for (const { weapon, x: fallen } of war.owed) war.gear = [...war.gear, lie(war, weapon, aside(x, fallen), 190)];
    war.owed = [];
  }
  war.gear = war.gear
    .filter((g) => Math.abs(g.x - x) < 2600)
    .map((g) => {
      const floor = terrain(g.x);
      const vy = g.y > floor ? g.vy - GRAVITY * dt : 0;
      return { ...g, t: g.t + dt, vy, y: Math.max(floor, g.y + vy * dt) };
    });
  const sitting = crouch > 0.6;
  if (!sitting) warrior.took = false; // up again, and ready to choose again
  const free = !warrior.dead && !warrior.trip && !warrior.knock && !warrior.action && !warrior.trophy && !warrior.thrown;
  const under = sitting && free && !warrior.took && // (of two, the nearer: it is the one whose name is shown)
    war.gear.filter((g) => Math.abs(g.x - x) < NEAR && Math.abs(g.y - y) < 40).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  warrior.taking = under ? { id: under.id, t: (warrior.taking?.id === under.id ? warrior.taking.t : 0) + dt } : null;
  if (!under || warrior.taking.t < TAKING) return;

  // the old one stays where he was, or where he lost it, so that he can change back
  const lost = warrior.dropped.find((d) => d.kind === "sword");
  const left = lie(war, warrior.weapon, lost ? landing(lost.x) : under.x);
  war.gear = [...war.gear.filter((g) => g.id !== under.id), left];
  warrior.dropped = warrior.dropped.filter((d) => d.kind !== "sword");
  // the Aegis takes the old shield's place; a sound one is his again when he gives it up
  if (under.weapon === "aegis") {
    warrior.dropped = warrior.dropped.filter((d) => d.kind !== "shield");
    warrior.shield = SHIELD;
  }
  // the sky greets whoever takes up the axe
  if (under.weapon === "zeus") {
    warrior.raise = 1.3;
    war.anointed = { id: left.id, x: under.x };
  }
  Object.assign(warrior, { weapon: under.weapon, taking: null, took: true, chain: 0, step: null, spark: 0, storm: 0, found: { id: left.id, name: weaponOf({ weapon: under.weapon }).name } });
}
