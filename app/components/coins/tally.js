// What the battle has earned him this frame: war.pay, a list of { amount, x, y }. It changes
// nothing in the fight; it only watches it. Practice and the guide are paid nothing.
import { ULTIMATES } from "../spartan/combos";
import { PAYS, SWEEP } from "./prices";

const TRAILS = 0.8; // seconds after a power in which what it began still counts as its own

// Is a full power still at work: his own stroke, or what it sent out?
const powering = (war, warrior) => (warrior.action?.name === "sword" && ULTIMATES.has(warrior.action.move)) || Boolean(war.charge || war.sky || war.wrath || war.cuts) || warrior.thrown?.phase === "storm";

// beaten: those beaten in this frame (never one who ran, and never the same one twice).
export function tally(war, warrior, beaten, dt) {
  war.pay = [];
  const called = warrior.action?.name === "sword" && ULTIMATES.has(warrior.action.move);
  if (called && !war.calledNow) war.power = { beaten: 0, left: 0, paid: false };
  war.calledNow = called;
  if (war.power) {
    war.power = { ...war.power, left: powering(war, warrior) ? TRAILS : war.power.left - dt };
    if (war.power.left <= 0) war.power = null;
  }
  if (war.practice) return;
  for (const foe of beaten) {
    if (PAYS[foe.kind]) war.pay.push({ kind: foe.kind, amount: PAYS[foe.kind], x: foe.x, y: foe.y + 110 });
    if (!war.power) continue;
    war.power.beaten += 1;
    if (war.power.beaten >= SWEEP.beats && !war.power.paid) {
      war.power.paid = true;
      war.pay.push({ amount: SWEEP.pays, x: foe.x, y: foe.y + 170, sweep: true });
    }
  }
}
