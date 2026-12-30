// Every price and reward in the game, in one place.

// What beating one of them pays. One who runs away pays nothing.
export const PAYS = { swordsman: 5, spearman: 10, champion: 100 };
// One full power that beats this many, or more: so much extra, once for that power.
export const SWEEP = { beats: 3, pays: 10 };
export const DAILY = 50; // the first journey of the player's day

// The suits that can be bought, cheapest first.
export const SUIT_PRICES = [
  { id: "crimson", name: "Crimson Guard", price: 150 },
  { id: "shadow", name: "Shadow", price: 400 },
  { id: "ice", name: "Ice Warrior", price: 800 },
  { id: "gold", name: "Golden King", price: 1500 },
];
// Not for sale: it is his when he has beaten the Warlord so many times.
export const PRIZE_SUIT = { id: "zeus", name: "Son of Zeus", warlords: 3 };
