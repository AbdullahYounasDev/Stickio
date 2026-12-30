// The weapons he can fight with. A new one is an entry here, its moves in combos.js (SWORD),
// their damage in enemies/types.js (DAMAGE) and its look in equipment/.
// (Rules only: the drawings take their lengths from here, so that nothing here needs drawing.)
export const SWORD_LENGTH = 90, SPEAR_LENGTH = 196; // from the grip to the point
export const TWIN_LENGTH = 82;
export const HAMMER_LENGTH = 74; // from the grip to the middle of its head
export const ZEUS_LENGTH = 76;

// The quick step back he has in place of a shield. safe: how long nothing can touch him;
// wait: from one step to the next.
export const STEP = { time: 0.24, safe: 0.2, wait: 0.8, speed: 520 };
// Shield Break, the sword's: the shield raised this short a time before a blow turns it back on
// the one who dealt it. rest: a press sooner than this after the last is not a fresh one, so
// that tapping quickly gains nothing. stuns, stunsBoss: how long they stand helpless.
export const GUARD = { fresh: 0.2, rest: 0.5, stuns: 1.2, stunsBoss: 0.4 };

// Blade Storm, the twins': every stroke that hits is a step, and each makes the next ones quicker.
// lasts: how long without a hit before it is gone (a wound ends it at once).
export const STORM = { steps: 5, quicker: 0.05, lasts: 3 };

export const untouchable = (warrior) => Boolean(warrior.step) && warrior.step.t < STEP.safe;

// The hammer in flight. wait: from one throw to the next. most: how many it knocks down on
// the way out. far, speed: of that flight. back, quicken: how fast it returns, and how much
// faster each second. longest: after so long on the way back it is simply in his hand.
export const HURL_WEAPON = { move: "fling", hits: ["fling", "flingBack"], icon: "Hammer", say: "Throw the hammer", wait: 2.5, most: 3, far: 440, speed: 920, hang: 0.18, back: 760, quicken: 2600, longest: 1.2, catch: 0.32 };
// The Aegis in flight: from one enemy to the next, up to most. reach: how far ahead it looks
// for the first; hop: and from each for another.
export const HURL_AEGIS = { move: "discus", hits: ["discus"], icon: "Aegis", say: "Throw the Aegis", wait: 2, most: 4, reach: 460, hop: 320, far: 330, speed: 1050, hang: 0, back: 900, quicken: 2800, longest: 1.1, catch: 0.26 };
// Aegis Ricochet: seconds for the first bounce, and how much quicker each one is, down to least.
export const RICOCHET = { first: 0.24, quicker: 0.84, least: 0.07 };
// The Axe of Zeus. every: about every so many strokes that land, a bolt falls on another
// enemy. gap: seconds between the bolts of the Wrath of Zeus.
export const BOLTS = { every: 4, gap: 0.12 };
// How the heavy weapons get past a lesser man's shield (never the Warlord's guard).
// shatter: strokes that knock it out of his hand for good. open: strokes that drive him back
// and hold his guard open, so that the next one lands; for so long, and pushed so hard.
export const BREAKS = { shatter: ["hew", "rive", "sunder", "reave", "smite"], open: ["maul", "backswing", "quake", "ram", "meteor", "whirl"], lasts: 0.75, push: 220 };
// The Forge Storm: seconds for the whole path, and how much of the view each way it visits.
export const STORM_PATH = { time: 1.2, sight: 0.62 };

// chain: three strokes, pressed one after another. running and air: what a press gives then.
// length: from the grip to the point. noShield: it takes both hands, and Shield steps back.
// fury: how much of a step towards Spartan Fury one stroke is.
// boss: how much of its strokes' harm the Warlord takes (so that the Warlord is still a real fight).
export const WEAPONS = {
  sword: { name: "Xiphos", lost: "sword", chain: ["cut", "thrust", "spin"], running: "wheel", air: "dive", length: SWORD_LENGTH },
  spear: { name: "Long Spear", lost: "spear", chain: ["jab", "drive", "pierce"], running: "joust", air: "skewer", ultimate: "wrath", length: SPEAR_LENGTH, boss: 0.62 },
  hammer: { name: "Hammer of Hephaestus", lost: "hammer", chain: ["maul", "backswing", "quake"], running: "ram", air: "meteor", ultimate: "forge", length: HAMMER_LENGTH + 14, boss: 0.95, throws: HURL_WEAPON },
  // (aegis: it is his shield and his weapon both; it never wears and no stone takes it from him)
  aegis: { name: "The Aegis", lost: "shield", chain: ["rap", "edge", "whirl"], running: "shove", air: "crash", ultimate: "ricochet", length: 40, boss: 0.3, throws: HURL_AEGIS, aegis: true },
  // (only the Warlord drops it: finds.js)
  zeus: { name: "Axe of Zeus", lost: "axe", chain: ["hew", "rive", "sunder"], running: "reave", air: "smite", ultimate: "olympian", length: ZEUS_LENGTH + 30, boss: 0.7, sky: true },
  twins: { name: "Twin Blades", lost: "blades", chain: ["slice", "cross", "flurry"], running: "rush", air: "cyclone", ultimate: "thousand", length: TWIN_LENGTH, noShield: true, fury: 0.6, boss: 0.9 },
};

export const weaponOf = (warrior) => WEAPONS[warrior.weapon] ?? WEAPONS.sword;

// What he can come across on the road. The xiphos he starts with is left behind when he
// takes another, so it is not among them.
export const FOUND = ["spear", "twins", "hammer", "aegis"];
