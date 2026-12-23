// Small stones on the path. Walk into one and he may stumble or fall; jump it, or
// creep past sitting. Placed from position numbers, like the rest of the world.
import { noise, surface, terrain } from "../level";

const GAP = 420;

export function stoneAt(i) {
  if (i < 1 || noise(i + 8100) > 0.7) return null;
  const x = Math.round(i * GAP + noise(i + 8000) * 220);
  const y = terrain(x);
  // Only on level, empty ground, well away from ledges, trenches and wood.
  const clear = [-90, -45, 0, 45, 90].every((d) => surface(x + d) === y && terrain(x + d) === y);
  return clear ? { id: i, x, y } : null;
}

export function stonesBetween(from, to) {
  const list = [];
  for (let i = Math.floor(from / GAP) - 1; i <= Math.floor(to / GAP) + 1; i++) {
    const stone = stoneAt(i);
    if (stone && stone.x >= from && stone.x <= to) list.push(stone);
  }
  return list;
}
