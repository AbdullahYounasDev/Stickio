// How hard the battle is. "Heat" grows with time and with every enemy beaten; each whole
// step of heat is a new level. Falling gives some of it back, so a player who is struggling
// restarts two levels easier.
const SECONDS_PER_LEVEL = 75;
const KILLS_PER_LEVEL = 6;
const TOP = 8;

export const levelOf = (heat) => Math.min(TOP, 1 + Math.floor(heat));
export const heatFromTime = (seconds) => seconds / SECONDS_PER_LEVEL;
export const heatFromKill = 1 / KILLS_PER_LEVEL;
export const heatAfterFall = (heat) => Math.max(0, Math.min(heat, TOP - 1) - 2);

// What a level means for the enemies who arrive during it.
export function stats(level, base) {
  const n = level - 1;
  return {
    together: Math.min(3, 1 + Math.floor(level / 2)), // how many at once
    wait: Math.max(1.2, 4.5 - n * 0.5), // seconds before the next arrives
    fromBehind: level >= 4 ? 0.3 : 0, // chance of one coming at his back
    health: base.health + n * 10,
    damage: Math.round(base.damage + n * 1.5),
    shieldDamage: Math.round(base.shieldDamage + n * 1.5),
    speed: base.speed + n * 8,
    windup: Math.max(0.36, base.windup - n * 0.028),
    recover: Math.max(0.45, base.recover - n * 0.065),
  };
}
