// The enemies and their numbers. A new kind of enemy starts with a new entry here.
// These are the level 1 values; difficulty.js raises them as the battle goes on.
export const ENEMIES = {
  swordsman: {
    furyKills: true, // Spartan Fury finishes him outright; stronger kinds to come only take its damage
    name: "Swordsman", health: 100, speed: 122,
    damage: 9, // to his health
    shieldDamage: 11, // to his shield when he blocks
    windup: 0.38, // the raised sword you can see coming
    strike: 0.15, recover: 0.45,
    size: 1,
  },
  // Longer reach than a sword, a tall shield that turns your blows, and three powers of their own.
  spearman: {
    furyKills: true,
    name: "Spearman", health: 120, speed: 112,
    damage: 10, shieldDamage: 12,
    windup: 0.45, strike: 0.18, recover: 0.55,
    size: 1,
    reach: 50, // stands this much further off than a swordsman
    blocks: true,
  },
  // A boss. Light strokes do not move him, nothing comes off him while he lives, and every
  // third swing is a crushing blow that a shield only half stops.
  champion: {
    name: "Warlord", health: 700, speed: 110,
    damage: 13, shieldDamage: 9,
    windup: 0.55, strike: 0.18, recover: 0.6,
    size: 1.38, furyKills: false, tough: true, crushEvery: 3,
    reach: 25, // stands an axe's length off
    // Worn down to this share of his health he drops to his knees. Finish him within
    // yieldFor seconds, or he gets up again with `rises` of his health.
    finishAt: 0.15, yieldFor: 6, rises: 0.3,
    // below this share he is too weak to turn a javelin aside, and takes its full force
    spearAt: 0.4,
  },
};

export const SPEAR_EVERY = 3; // beaten enemies before a spearman comes, and between them
export const BOSS_AT = 6; // beaten enemies before the first boss
export const BOSS_EVERY = 12; // and between one boss and the next

export const HEALTH = 100;
export const SHIELD = 100;
// Health comes back by itself once he has gone unwounded a while: after: seconds since the
// last wound. rate, boss: health a second, on the road and while the Warlord fights.
export const MEND = { after: 3, rate: 4, boss: 1.5 };
export const NEW_SHIELD_AFTER = 20; // seconds after it breaks

// What each of his attacks takes from an enemy.
// (the spear hits less often than the sword, from further off)
// The found weapons are prizes: by the second, the spear does about 35% more than the sword
// and the twin blades half as much again (they cut two to four times a stroke).
export const DAMAGE = { slice: 13, cross: 13, flurry: 8, xslash: 34, rush: 16, cyclone: 16, jab: 38, drive: 46, pierce: 68, joust: 40, slam: 70, skewer: 80, maul: 56, backswing: 62, quake: 100, ram: 72, meteor: 84, punch: 10, fling: 32, flingBack: 22, forge: 160, hew: 44, rive: 48, sunder: 78, reave: 60, smite: 72, olympian: 170, zap: 70, rap: 28, edge: 36, whirl: 55, shove: 60, crash: 64, discus: 44, ricochet: 160, cut: 20, thrust: 25, spin: 35, wheel: 55, dive: 40, wrath: 160, thousand: 150, javelin: 50, comet: 125, phalanx: 120, judgement: 150 };
export const HEAVY = 40; // a blow this strong stops an enemy mid-swing
export const HEADSHOT = 1.6; // a javelin in the head does this much more
// How often a killing sword stroke of each kind takes the head off (see dismember.js).
export const BEHEADS = { slice: 0.15, cross: 0.25, flurry: 0.2, rush: 0.25, cyclone: 0.3, cut: 0.35, spin: 0.7, wheel: 0.6, dive: 0.35, comet: 0.7, phalanx: 0.6, judgement: 0.8, wrath: 0.5, maul: 0.15, quake: 0.2, meteor: 0.15, forge: 0.2, hew: 0.45, rive: 0.45, sunder: 0.6, reave: 0.5, smite: 0.4, olympian: 0.2, zap: 0.1, edge: 0.3, whirl: 0.2, ricochet: 0.3, thousand: 0.7, reap: 0.85 };
