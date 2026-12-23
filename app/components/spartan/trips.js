// What happens when his foot catches a stone.
import { stonesBetween } from "./stones";

export const TRIPS = { stumble: 0.65, fall: 1.7 }; // seconds each lasts

// Running into a stone throws him down. Walking, he mostly only stumbles.
// Returns null when he gets away with it, else the trip and what comes off him.
export function tripOver(running, has, random = Math.random) {
  if (random() < 0.12) return null; // now and then his foot just misses
  const kind = running || random() < 0.18 ? "fall" : "stumble";
  const lost = [];
  if (kind === "fall") {
    if (has("helmet")) lost.push("helmet");
    const extra = ["shield", "sword", "case"].filter(has);
    if (extra.length && random() < 0.45) lost.push(extra[Math.floor(random() * extra.length)]);
  } else {
    const roll = random();
    const slipped = roll < 0.35 ? "shield" : roll < 0.5 ? "sword" : roll < 0.62 ? "case" : null;
    if (slipped && has(slipped)) lost.push(slipped);
  }
  return { kind, lost };
}

// The stone his foot met on the way from one spot to the next, if any.
export function stoneHit(from, to, spent) {
  const step = to - from;
  if (!step || Math.abs(step) > 60) return null; // standing, or moved there by a respawn
  const lead = Math.sign(step) * 16; // the leading foot
  return stonesBetween(Math.min(from, to) + lead, Math.max(from, to) + lead).find((s) => !spent.includes(s.id)) ?? null;
}
