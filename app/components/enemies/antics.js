// The comic turns a fight can take: a man booted into his friends, one who trips on a stone
// while running, and the last of a band losing his nerve. Rules only.
import { stonesBetween } from "../spartan/stones";
import { fling, spurt } from "./gore";
import { ENEMIES } from "./types";

export const KICK = { time: 0.45, at: 0.16, reach: 150 };
export const DOWN = 1.75; // seconds from losing his feet to standing again
const BOOTED = 620, PINS = 55, FLEE_SPEED = 270;
export const RUSH_FROM = 330, RUSH = 1.8; // from further off than this a swordsman runs in

const living = (f) => f.state !== "dead" && !ENEMIES[f.kind].tough;

// Off his feet. fall: which way he goes down; speed: how fast he is sent, signed.
export function tumble(foe, fall, speed, hop) {
  Object.assign(foe, { state: "tumble", t: 0, fall, push: speed, hop, hit: false, guard: 0, rushing: false, walk: 0, downFor: undefined });
}

// The Spartan's boot. hurt(foe, amount, from) takes their health.
export function kicks(war, warrior, { x, y, dir }, hurt) {
  const action = warrior.action;
  if (action?.name !== "kick" || action.landed || action.t < KICK.at) return;
  warrior.action = { ...action, landed: true };
  const reached = war.foes
    .filter((f) => f.state !== "dead" && f.state !== "yield" && (f.x - x) * dir > -20 && (f.x - x) * dir < KICK.reach && Math.abs(f.y - y) < 80)
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (!reached) return;
  war.booted = (war.booted ?? 0) + 1;
  if (ENEMIES[reached.kind].tough) {
    reached.push = dir * 150; // a giant only gives a step
    // but caught as he reaches for you, he is put off his balance
    if (reached.attack === "grab" && (reached.state === "windup" || reached.state === "grab")) Object.assign(reached, { state: "stunned", t: 0, guard: 0, stunFor: undefined });
    return;
  }
  reached.dir = -dir;
  tumble(reached, "back", dir * BOOTED, 46);
  hurt(reached, 18, x);
}

// One frame of a man who is down, or going down. Those he flies into go with him.
export function tumbling(war, foe, dt, hurt) {
  if (foe.fall === "back" && Math.abs(foe.push) > 170) {
    for (const other of war.foes) {
      if (other === foe || !living(other) || other.state === "tumble" || Math.abs(other.x - foe.x) > PINS) continue;
      other.dir = -Math.sign(foe.push);
      tumble(other, "back", foe.push * 0.85, 34);
      war.booted = (war.booted ?? 0) + 1;
      hurt(other, 14, foe.x - foe.push);
    }
  }
  if (foe.t >= (foe.downFor ?? DOWN)) Object.assign(foe, { state: "stand", t: 0, downFor: undefined });
}

// A man running or charging who meets a stone goes flying, and his headgear with him.
export function tripsOnStone(war, foe, from, hurt) {
  const to = foe.x;
  if (!(foe.rushing || foe.state === "charge") || Math.abs(to - from) < 0.5) return;
  const spent = foe.spent ?? [];
  const stone = stonesBetween(Math.min(from, to), Math.max(from, to)).find((s) => !spent.includes(s.id) && Math.abs(s.y - foe.y) < 24);
  if (!stone) return;
  foe.spent = [...spent, stone.id];
  const way = Math.sign(to - from);
  tumble(foe, "forward", way * 330, 40);
  if (!foe.bareheaded) {
    foe.bareheaded = true;
    fling(war, "hat", foe.x, foe.y + 165, way * 260, 260, way, { who: foe.kind, seed: foe.seed });
  }
  spurt(war, foe.x, foe.y + 20, way, 6, 0.5);
  war.booted = (war.booted ?? 0) + 1;
  hurt(foe, 16, foe.x - way * 10);
}

// Weapons down and away.
function panic(war, foe) {
  const way = -foe.dir;
  if (!foe.lost.right && !foe.bare) fling(war, foe.kind === "spearman" ? "spear" : "sword", foe.x + foe.dir * 26, foe.y + 100, way * 60, 260, way, {});
  if (ENEMIES[foe.kind].blocks && !foe.lost.left && !foe.unarmed && !foe.shieldless) fling(war, "wicker", foe.x, foe.y + 90, way * 40, 200, way);
  Object.assign(foe, { unarmed: true, state: "flee", t: 0, rushing: false });
}

// One who has lost their nerve runs as soon as they are on their feet.
export function fleeing(war, foe, him) {
  if (foe.scared && ["walk", "stand", "recover", "windup"].includes(foe.state)) panic(war, foe);
  if (foe.state !== "flee") return null;
  foe.dir = Math.sign(foe.x - him.x) || foe.dir;
  foe.walk = 1;
  return foe.dir * FLEE_SPEED;
}

// When a band is cut down to one, that one breaks.
export function loseNerve(war, fell, him) {
  if (!fell) return;
  const left = war.foes.filter((f) => f.state !== "dead" && !f.scared);
  if (left.length === 1 && !ENEMIES[left[0].kind].tough && Math.abs(left[0].x - him.x) < 700) left[0].scared = true;
}
