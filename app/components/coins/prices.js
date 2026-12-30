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
export const AXE_WARLORDS = 1; // beaten so often, the Axe of Zeus is his to practise with
// What is told to him, once, when he has beaten that many.
export const NEWS = [
  { id: "axe", warlords: AXE_WARLORDS, text: "AXE OF ZEUS UNLOCKED" },
  { id: PRIZE_SUIT.id, warlords: PRIZE_SUIT.warlords, text: "SON OF ZEUS UNLOCKED" },
];
