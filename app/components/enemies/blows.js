// What an enemy's blow does to him.
import { ULTIMATES } from "../spartan/combos";
import { drop } from "../spartan/drops";
import { spurt } from "./gore";

// An enemy's blow lands on him, or on his shield. from: where it comes from.
// heavy: twice as hard, and half of it comes through the shield.
// force: harder by so much. low: under the shield, and it throws him down. under: past the shield.
// great: throws him over if unguarded. driven: forces him back behind the shield.
// Returns what it met: "shield", "flesh", or nothing.
export function blow(war, warrior, foe, { x, y, dir }, { heavy = false, from = foe.x, force = 1, low = false, under = false, great = false, driven = false } = {}) {
  // nothing touches him as he finishes a boss or looses an ultimate
  if (warrior.action?.name === "execute" || warrior.action?.name === "impale" || ULTIMATES.has(warrior.action?.move)) return;
  if (warrior.knock?.kind === "roll") return; // already tumbling: let him get up
  const facing = Math.sign(from - x) === dir;
  const away = Math.sign(x - from) || -dir;
  const shove = (kind) => (warrior.knock = { kind, t: 0, dir: away });
  // without his sword a man only has a fist to hit with
  const weight = (foe.lost.right ? 0.5 : 1) * (heavy ? 2 : 1) * force;
  let harm = Math.round(foe.power.damage * weight);
  if (!low && !under && warrior.block > 0.6 && facing) {
    if (great || driven) shove("slide");
    warrior.shield = Math.max(0, warrior.shield - Math.round(foe.power.shieldDamage * weight));
    warrior.blocked += 1;
    foe.push = dir * 90; // he bounces off the bronze
    if (warrior.shield === 0) {
      warrior.dropped = [...warrior.dropped, { ...drop("shield", { x, y, dir }), broken: true }];
      warrior.block = 0;
    }
    if (!heavy) return "shield";
    harm = Math.round(harm / 2);
  } else if (great) shove("roll");
  warrior.health = Math.max(0, warrior.health - harm);
  warrior.hurt = 0.35;
  spurt(war, x, y + 115, -Math.sign(from - x) || -dir, warrior.health ? 9 : 30);
  warrior.action = null; // a hit breaks his stroke
  if (low && warrior.health > 0) warrior.trip = { kind: "fall", t: 0, running: false };
  if (warrior.health === 0) Object.assign(warrior, { dead: true, action: null, trip: null, knock: null, block: 0 });
  return "flesh";
}

// A hole broken into the ground, which stays.
export const dent = (war, x, y, width) => (war.dents = [...war.dents, { id: war.next++, x, y, width }].slice(-8));
