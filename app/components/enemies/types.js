// The enemies and their numbers. A new kind of enemy starts with a new entry here.
// These are the level 1 values; difficulty.js raises them as the battle goes on.
export const ENEMIES = {
  swordsman: {
    name: "Swordsman", health: 100, speed: 95,
    damage: 12, // to his health
    shieldDamage: 14, // to his shield when he blocks
    windup: 0.55, // the raised sword you can see coming
    strike: 0.22, recover: 0.9,
  },
};

export const HEALTH = 100;
export const SHIELD = 100;
export const HEAL_ON_KILL = 10;
export const NEW_SHIELD_AFTER = 20; // seconds after it breaks

// What each of his attacks takes from an enemy.
export const DAMAGE = { cut: 20, thrust: 25, spin: 35, lunge: 40, dive: 40, javelin: 50, fury: 90 };
export const HEAVY = 40; // a blow this strong stops an enemy mid-swing
export const HEADSHOT = 1.6; // a javelin in the head does this much more
// How often a killing sword stroke of each kind takes the head off (see dismember.js).
export const BEHEADS = { cut: 0.35, spin: 0.7, dive: 0.35, fury: 0.8 };
