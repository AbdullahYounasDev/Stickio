// Blood, and the things that fly off a beaten enemy. Rules only; GoreScene.js draws them.
import { PIT, surface } from "../level";

const GRAVITY = 900;
const MOST_DROPS = 240, MOST_STAINS = 70;
export const STAIN_LASTS = 14;

const between = (a, b) => a + Math.random() * (b - a);

// A burst of blood from (x, y), thrown towards dir.
// war.lite: on a slow device there is much less of it
export function spurt(war, x, y, dir, count, force = 1) {
  const drops = Array.from({ length: war.lite ? Math.ceil(count / 3) : count }, (_, n) => ({
    x: x + between(-4, 4), y: y + between(-4, 4),
    vx: dir * between(20, 190) * force + between(-40, 40), vy: between(-20, 230) * force,
    r: between(2.2, 5),
    spark: count >= 6 && n % 2 === 0, // shown as a gold spark when Blood is off: hits only, not the drips
  }));
  war.blood = [...war.blood, ...drops].slice(war.lite ? -60 : -MOST_DROPS);
}

// A head or a sword, sent spinning.
export function fling(war, kind, x, y, vx, vy, dir, extra) {
  war.debris = [...war.debris, { id: war.next++, kind, x, y, vx, vy, dir, turn: 0, spin: between(200, 520) * dir, t: 0, ...extra }].slice(war.lite ? -6 : -14);
}

export function updateGore(war, dt) {
  const stains = [];
  war.blood = war.blood.flatMap((d) => {
    const next = { ...d, x: d.x + d.vx * dt, y: d.y + d.vy * dt, vy: d.vy - GRAVITY * dt };
    const floor = surface(next.x);
    if (floor > PIT && next.y <= floor) {
      stains.push({ x: next.x, y: floor, r: d.r, t: 0 });
      return [];
    }
    return next.y > -200 ? [next] : [];
  });
  war.stains = [...war.stains.map((s) => ({ ...s, t: s.t + dt })).filter((s) => s.t < STAIN_LASTS), ...stains].slice(war.lite ? -20 : -MOST_STAINS);

  war.debris = war.debris
    .map((d) => {
      const item = { ...d, t: d.t + dt };
      if (item.rest) return item;
      item.vy -= GRAVITY * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.turn += item.spin * dt;
      const floor = surface(item.x) + (item.kind === "head" || item.kind === "hat" ? 16 : 5);
      if (floor > PIT + 20 && item.y <= floor && item.vy < 0) {
        item.y = floor;
        [item.vy, item.vx, item.spin] = [-item.vy * 0.35, item.vx * 0.55, item.spin * 0.5];
        if (item.kind === "head") spurt(war, item.x, item.y - 8, Math.sign(item.vx) || 1, 4, 0.4);
        if (item.vy < 60) {
          item.rest = true;
          item.turn = item.kind === "head" ? item.turn : item.kind === "hat" ? 25 * item.dir : 90 * item.dir; // swords and arms lie flat
        }
      }
      return item;
    })
    .filter((d) => d.t < 9 && d.y > -200);
}
