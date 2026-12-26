// Small stones on the path. Walk into one and he may stumble or fall; jump it, or
// creep past sitting. Placed from position numbers, like the rest of the world.
import { noise, surface, terrain } from "../level";
import { world } from "../random";

// The path is cut into long stretches. Each may hold one stone, anywhere along it, so
// the distance between stones is never the same. They are rarer than the obstacles.
const STRETCH = 620;
const CHANCE = 0.75; // some stretches have none
const TRIES = 4; // other spots to try when the first is not on level, empty ground
const APART = 420; // never closer than this, so there is room to land between two

// Only on level, empty ground, well away from ledges, trenches and wood.
function clear(x) {
  const y = terrain(x);
  return [-90, -45, 0, 45, 90].every((d) => surface(x + d) === y && terrain(x + d) === y);
}

// Where this stretch would put its stone, or null.
function spot(i) {
  if (i < 1 || noise(i + 8100) > CHANCE) return null;
  for (let n = 0; n < TRIES; n++) {
    const x = Math.round((i + noise(i * TRIES + n + 8000)) * STRETCH);
    if (clear(x)) return { id: i, x, y: terrain(x) };
  }
  return null;
}

export function stoneAt(i) {
  if (world.flat) return null;
  const stone = spot(i);
  const before = stone && spot(i - 1);
  return before && stone.x - before.x < APART ? null : stone;
}

export function stonesBetween(from, to) {
  const list = [];
  for (let i = Math.floor(from / STRETCH) - 1; i <= Math.floor(to / STRETCH) + 1; i++) {
    const stone = stoneAt(i);
    if (stone && stone.x >= from && stone.x <= to) list.push(stone);
  }
  return list;
}
