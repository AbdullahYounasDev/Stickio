// The Spartan's own rules, run every frame: power and running, striking, throwing,
// and the javelins in flight.
import { ceiling, PIT, surface } from "../level";
import { EQUIPMENT } from "./equipment";

export const RUN_SPEED = 330;

export const WARRIOR = { power: 0, run: 0, action: null, block: 0, combo: 0, javelins: EQUIPMENT.javelin.carry, refill: 0, flying: [] };

const smooth = (t) => t * t * (3 - 2 * t);

// keys: what is held. Returns the warrior a moment later.
export function updateWarrior(warrior, keys, dt, { x, y, facing, crouch }) {
  let { power, action, block, combo, javelins, refill, flying } = warrior;
  const spear = EQUIPMENT.javelin;

  // Power builds while held and drains when let go. Walking becomes running in between.
  power = Math.min(1, Math.max(0, power + dt * (keys.has("Power") ? 1.1 : -0.7)));
  // The shield comes forward when D is held, whatever else he is doing, and on its own when he sits.
  const guard = keys.has("Block") || keys.has("ArrowDown") || crouch > 0.5;
  block += ((guard ? 1 : 0) - block) * (1 - Math.exp(-18 * dt));
  const run = smooth(Math.min(1, Math.max(0, (power - 0.3) / 0.45))) * (1 - crouch) * (1 - 0.85 * block);

  if (!action) {
    if (keys.has("Strike")) [action, combo] = [{ name: "sword", t: 0, kind: combo % 2 }, combo + 1]; // cut, then thrust
    else if (keys.has("Throw") && javelins > 0) action = { name: "javelin", t: 0 };
  } else {
    const before = action.t / EQUIPMENT[action.name].time;
    action = { ...action, t: action.t + dt };
    const after = action.t / EQUIPMENT[action.name].time;
    if (action.name === "javelin" && before < spear.release && after >= spear.release) {
      const dir = facing < 0 ? -1 : 1;
      javelins -= 1;
      flying = [...flying.slice(-7), { id: performance.now(), x: x + dir * 34, y: y + 150, vx: dir * (spear.speed + run * 220), vy: spear.loft, stuck: 0 }];
    }
    if (after >= 1) action = null;
  }

  // The case on his back fills up again, one javelin at a time.
  refill = javelins < spear.carry ? refill + dt : 0;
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
    .filter((j) => j.stuck < 6 && j.y > -150);

  return { power, run, action, block, combo, javelins, refill, flying };
}
