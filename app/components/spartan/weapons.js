// The weapons he can fight with. A new one is an entry here, its moves in combos.js (SWORD),
// their damage in enemies/types.js (DAMAGE) and its look in equipment/.
// (Rules only: the drawings take their lengths from here, so that nothing here needs drawing.)
export const SWORD_LENGTH = 90, SPEAR_LENGTH = 196; // from the grip to the point

// chain: three strokes, pressed one after another. running and air: what a press gives then.
// length: from the grip to the point.
export const WEAPONS = {
  sword: { name: "Xiphos", lost: "sword", chain: ["cut", "thrust", "spin"], running: "wheel", air: "dive", length: SWORD_LENGTH },
  spear: { name: "Long Spear", lost: "spear", chain: ["jab", "drive", "pierce"], running: "joust", air: "skewer", length: SPEAR_LENGTH },
};

export const weaponOf = (warrior) => WEAPONS[warrior.weapon] ?? WEAPONS.sword;

// What he can come across on the road. The xiphos he starts with is left behind when he
// takes another, so it is not among them.
export const FOUND = ["spear"];
