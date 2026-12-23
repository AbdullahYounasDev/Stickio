// Which sounds the Spartan makes between one frame of the game and the next.
import { EQUIPMENT } from "./equipment";

// The moment in each sword stroke when the blade cuts the air: the cut, then the thrust.
const STRIKE_AT = [0.36, 0.32];

export function spartanSounds(before, after) {
  const sounds = [];
  const was = before.warrior, is = after.warrior;

  // A footfall each time one foot or the other takes the weight.
  if (after.grounded && after.walk > 0.35 && Math.floor(before.cycle * 2) !== Math.floor(after.cycle * 2)) {
    sounds.push(is.run > 0.5 ? "runStep" : "step");
  }
  if (before.grounded && !after.grounded && after.vy > 0) sounds.push("jump");
  if (!before.grounded && after.grounded && before.vy < -120) sounds.push("land");

  if (is.action) {
    const { name, kind } = is.action;
    const time = EQUIPMENT[name].time;
    const now = is.action.t / time;
    const then = was.action?.name === name && was.action.t < is.action.t ? was.action.t / time : -1;
    const passed = (moment) => then < moment && now >= moment;
    if (name === "sword" && passed(STRIKE_AT[kind])) sounds.push(kind ? "thrust" : "swing");
    if (name === "javelin" && passed(0.12)) sounds.push("draw");
    if (name === "javelin" && passed(EQUIPMENT.javelin.release)) sounds.push("throw");
  }

  if (is.flying.some((j) => j.stuck && was.flying.some((o) => o.id === j.id && !o.stuck))) sounds.push("hit");
  if (was.block <= 0.5 && is.block > 0.5) sounds.push("shield");

  if (is.trip && !was.trip) sounds.push(is.trip.kind === "fall" ? "fall" : "trip");
  // Each thing has its own clatter as it strikes the ground.
  for (const d of is.dropped) {
    if (was.dropped.some((o) => o.id === d.id && o.bounces < d.bounces && d.bounces < 4)) sounds.push(`${d.kind}Drop`);
  }
  if (is.dropped.length < was.dropped.length) sounds.push("regain");
  else if (is.javelins > was.javelins && is.flying.length < was.flying.length) sounds.push("regain");
  return sounds;
}
