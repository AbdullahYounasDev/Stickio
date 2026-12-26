// Things that have come off him: how they fly, bounce, roll, lie, and get picked up.
import { PIT, surface } from "../level";
import { NEW_SHIELD_AFTER } from "../enemies/types";
import { LOOSE, RETURN_AFTER } from "./equipment";

const GRAVITY = 1100;
const REACH = 46; // how close he must come to pick something up

// A thing knocked off at (x, y). It flies back past him, so he must choose to turn round.
export function drop(kind, { x, y, dir }, random = Math.random) {
  const height = { helmet: 160, shield: 110, sword: 90, case: 130 }[kind];
  const speed = 110 + random() * 90;
  return { id: `${kind}-${Math.round(x)}`, kind, x: x - dir * 12, y: y + height, vx: -dir * speed, vy: 170 + random() * 120, angle: 0, spin: -dir * 420, age: 0, bounces: 0 };
}

function move(item, dt) {
  const { rest, half, roll } = LOOSE[item.kind];
  let { x, y, vx, vy, angle, spin, bounces } = item;
  vy -= GRAVITY * dt;
  const next = x + vx * dt;
  if (surface(next) > y - half + 22) vx = -vx * 0.4; // bounces back off a ledge or log
  else x = next;
  y += vy * dt;
  angle += spin * dt;

  const floor = surface(x);
  if (floor > PIT && y <= floor + half) {
    y = floor + half;
    if (vy < -90) {
      [vy, vx, spin, bounces] = [-vy * 0.35, vx * 0.7, spin * 0.6, bounces + 1];
    } else {
      vy = 0;
      vx *= Math.exp(-(roll === 1 ? 1.4 : 5) * dt);
      // A helmet keeps rolling; the others settle flat.
      spin = roll === 1 && Math.abs(vx) > 8 ? (vx / 24) * 57 : 0;
      if (!spin) angle += (Math.round((angle - rest) / 360) * 360 + rest - angle) * (1 - Math.exp(-12 * dt));
    }
  }
  return { ...item, x, y, vx, vy, angle, spin, bounces, age: item.age + dt };
}

// Returns the things still lying about, and those he has got back and how.
export function updateDrops(dropped, dt, { x, y, grounded, busy }) {
  const left = [];
  const regained = [];
  for (const before of dropped) {
    // held back by a mission's story: it neither moves nor comes back by itself
    if (before.kept) {
      left.push(before);
      continue;
    }
    const item = move(before, dt);
    // A broken shield cannot be picked up; a new one comes to him later.
    const near = !item.broken && grounded && !busy && item.age > 0.8 && Math.abs(item.x - x) < REACH && Math.abs(item.y - y) < 60;
    if (near) regained.push({ kind: item.kind, how: "picked" });
    else if (item.age >= (item.broken ? NEW_SHIELD_AFTER : RETURN_AFTER) || (!item.broken && item.y < -150)) regained.push({ kind: item.kind, how: "returned", broken: item.broken });
    else left.push(item);
  }
  return { left, regained };
}
