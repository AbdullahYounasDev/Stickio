// Puts one of the enemy on the road at x.
import { arrive } from "../enemies/battle";
import { surface } from "../level";

export function place(war, kind, x, dir, extra) {
  arrive(war, x, 1, 1200, 1, kind);
  const foe = war.foes.at(-1);
  Object.assign(foe, { x, y: surface(x), dir, state: "stand", t: 0, walk: 0, ...extra });
  return foe;
}
