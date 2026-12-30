// What an enemy's blow does to him.
import { ROOM } from "../spartan/knock";
import { ceiling, surface } from "../level";
import { ULTIMATES } from "../spartan/combos";
import { drop } from "../spartan/drops";
import { GUARD, untouchable, weaponOf } from "../spartan/weapons";
import { spurt } from "./gore";

const REELS = 300; // no one further off than this is stunned by his shield
const holdsShield = (warrior) => (weaponOf(warrior).aegis ? !warrior.thrown : !weaponOf(warrior).noShield && !warrior.dropped.some((d) => d.kind === "shield"));

// An enemy's blow lands on him, or on his shield. from: where it comes from.
// heavy: twice as hard, and half of it comes through the shield.
// force: harder by so much. low: under the shield, and it throws him down. under: past the shield.
// great: throws him over if unguarded. driven: forces him back behind the shield.
// Returns what it met: "shield", "turned" (a shield raised at the last moment), "flesh", or nothing.
export function blow(war, warrior, foe, { x, y, dir }, { heavy = false, from = foe.x, force = 1, low = false, under = false, great = false, driven = false } = {}) {
  // nothing touches him as he finishes a boss or looses an ultimate
  if (warrior.action?.name === "execute" || warrior.action?.name === "impale" || warrior.action?.name === "zeus" || ULTIMATES.has(warrior.action?.move)) return;
  if (untouchable(warrior)) return; // stepping clear
  if (warrior.knock && warrior.knock.kind !== "slide") return; // already down: let him get up
  const facing = Math.sign(from - x) === dir;
  const away = Math.sign(x - from) || -dir;
  // Thrown only where there is road to land on: not into a wall, a log or a low beam.
  const blocked = () => {
    for (let d = 20; d <= ROOM; d += 20) if (surface(x + away * d) > y + 30 || ceiling(x + away * d) < y + 190) return true;
    return false;
  };
  const shove = (kind) => (warrior.knock = { kind: kind === "fall" && blocked() ? "stagger" : kind, t: 0, dir: away });
  // without his sword a man only has a fist to hit with
  const weight = (foe.lost.right ? 0.5 : 1) * (heavy ? 2 : 1) * force;
  let harm = Math.round(foe.power.damage * weight);
  const shielded = !low && !under && facing;
  // Shield Break: raised just in time, it costs him nothing and leaves the other helpless
  // (updateBattle stuns him once his own move is over)
  if (shielded && warrior.guardAge < GUARD.fresh && !warrior.trip && holdsShield(warrior)) {
    warrior.guardAge = GUARD.fresh; // one press turns one blow
    war.turned = { id: war.next++, x: x + dir * 46, y: y + 108, dir, foe: foe.id };
    if (foe.id !== undefined && foe.state !== "hurl" && Math.abs(foe.x - x) < REELS) foe.reels = true;
    return "turned";
  }
  // (one he could have stopped, had he raised his shield: the player may be told so)
  if (shielded && warrior.block <= 0.6 && holdsShield(warrior)) warrior.unguarded += 1;
  if (shielded && warrior.block > 0.6) {
    if (great || driven) shove("slide");
    const { aegis } = weaponOf(warrior); // the Aegis does not wear down
    if (!aegis) warrior.shield = Math.max(0, warrior.shield - Math.round(foe.power.shieldDamage * weight));
    warrior.blocked += 1;
    foe.push = dir * 90; // he bounces off the bronze
    if (warrior.shield === 0 && !aegis) {
      warrior.dropped = [...warrior.dropped, { ...drop("shield", { x, y, dir }), broken: true }];
      warrior.block = 0;
    }
    if (!heavy) return "shield";
    harm = Math.round(harm / (aegis ? 4 : 2)); // a crushing blow still hurts, even so
  } else if (great) shove("fall");
  warrior.health = Math.max(0, warrior.health - harm);
  warrior.hurt = 0.35;
  warrior.storm = 0; // and ends the storm of the twin blades
  spurt(war, x, y + 115, -Math.sign(from - x) || -dir, warrior.health ? 9 : 30);
  warrior.action = null; // a hit breaks his stroke
  if (low && warrior.health > 0) warrior.trip = { kind: "fall", t: 0, running: false };
  if (warrior.health === 0) Object.assign(warrior, { dead: true, action: null, trip: null, knock: null, block: 0 });
  return "flesh";
}

// A hole broken into the ground, which stays.
export const dent = (war, x, y, width) => (war.dents = [...war.dents, { id: war.next++, x, y, width }].slice(-8));
