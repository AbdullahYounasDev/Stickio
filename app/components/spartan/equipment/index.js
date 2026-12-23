// Everything the Spartan carries. New equipment goes here; the numbers are for combat later.
export const EQUIPMENT = {
  sword: { name: "Xiphos", slot: "swordHand", damage: 30, reach: 92 }, // its moves are in ../combos.js
  shield: { name: "Aspis", slot: "shieldArm", block: 0.8 },
  helmet: { name: "Helm", slot: "head", armour: 0.3 },
  javelin: { name: "Javelin", slot: "back", time: 0.52, release: 0.56, damage: 45, carry: 3, refill: 3.5, speed: 860, loft: 120, weight: 620 },
};

// How each thing behaves once it has come off him.
// name: shown to the player. rest: the angle it settles at. half: its height above the
// ground when lying. roll: how freely it keeps rolling.
export const LOOSE = {
  shield: { name: "shield", rest: -90, half: 13, roll: 0.5 },
  sword: { name: "sword", rest: 90, half: 6, roll: 0.15 },
  helmet: { name: "helmet", rest: 0, half: 20, roll: 1 },
  case: { name: "javelins", rest: 96, half: 12, roll: 0.3 },
};

export const RETURN_AFTER = 10; // seconds before a lost thing comes back by itself
