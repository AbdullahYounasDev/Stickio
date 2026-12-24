// What an enemy's blow does to him, and the words and numbers that fly up.
import { ULTIMATES } from "../spartan/combos";
import { drop } from "../spartan/drops";
import { spurt } from "./gore";

export const mark = (war, x, y, text, color) => war.marks.push({ id: war.next++, x, y, text, color, t: 0 });

// An enemy's blow lands on him, or on his shield. from: where it comes from.
// heavy: twice as hard, and half of it comes through the shield.
export function blow(war, warrior, foe, { x, y, dir }, { heavy = false, from = foe.x } = {}) {
  // nothing touches him as he finishes a boss or looses an ultimate
  if (warrior.action?.name === "execute" || warrior.action?.name === "impale" || ULTIMATES.has(warrior.action?.move)) return;
  const facing = Math.sign(from - x) === dir;
  // without his sword a man only has a fist to hit with
  const weight = (foe.lost.right ? 0.5 : 1) * (heavy ? 2 : 1);
  let harm = Math.round(foe.power.damage * weight);
  if (warrior.block > 0.6 && facing) {
    warrior.shield = Math.max(0, warrior.shield - Math.round(foe.power.shieldDamage * weight));
    warrior.blocked += 1;
    mark(war, x + dir * 50, y + 175, heavy ? "CRUSHING BLOW" : "BLOCK", heavy ? "#ff8a5c" : "#ffd35a");
    foe.push = dir * 90; // he bounces off the bronze
    if (warrior.shield === 0) {
      warrior.dropped = [...warrior.dropped, { ...drop("shield", { x, y, dir }), broken: true }];
      warrior.block = 0;
      mark(war, x, y + 215, "SHIELD BROKEN", "#ff8a5c");
    }
    if (!heavy) return;
    harm = Math.round(harm / 2);
  }
  warrior.health = Math.max(0, warrior.health - harm);
  warrior.hurt = 0.35;
  mark(war, x, y + 200, `-${harm}`, "#ff6a5c");
  spurt(war, x, y + 115, -Math.sign(from - x) || -dir, warrior.health ? 9 : 30);
  warrior.action = null; // a hit breaks his stroke
  if (warrior.health === 0) Object.assign(warrior, { dead: true, action: null, trip: null, block: 0 });
}

// A hole broken into the ground, which stays.
export const dent = (war, x, y, width) => (war.dents = [...war.dents, { id: war.next++, x, y, width }].slice(-8));
