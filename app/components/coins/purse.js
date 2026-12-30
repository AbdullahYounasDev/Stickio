// His coins, kept in this browser. Saved the moment they are earned, so that closing the tab
// loses nothing. Missing or broken data counts as an empty purse; where the browser will not
// save, they are kept for as long as the page is open.
import { AXE_WARLORDS, DAILY, NEWS, PRIZE_SUIT, SUIT_PRICES } from "./prices";

const KEY = "stickio-coins";
let held = null; // the purse, once the browser has refused to save it

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const clean = (saved) => {
  const purse = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  return { ...purse, coins: whole(purse.coins), day: typeof purse.day === "string" ? purse.day : "", owned: Array.isArray(purse.owned) ? purse.owned : [],
    wearing: typeof purse.wearing === "string" ? purse.wearing : "hoplite", warlords: whole(purse.warlords),
    told: Array.isArray(purse.told) ? purse.told : [] };
};

export function readPurse() {
  if (held) return held;
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(); }
}

function keep(purse) {
  try {
    localStorage.setItem(KEY, JSON.stringify(purse));
    held = null;
  } catch {
    held = purse;
  }
  return purse;
}

export function earn(amount) {
  const purse = readPurse();
  return keep({ ...purse, coins: purse.coins + whole(amount) }).coins;
}

// The player's own date.
export const today = (now = new Date()) => `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

// What the first journey of the day brings: nothing, after the first.
export function daily(day = today()) {
  const purse = readPurse();
  if (purse.day === day) return 0;
  keep({ ...purse, day, coins: purse.coins + DAILY });
  return DAILY;
}

// Is this suit his?
export const has = (id, purse = readPurse()) => id === "hoplite" || (id === PRIZE_SUIT.id ? purse.warlords >= PRIZE_SUIT.warlords : purse.owned.includes(id));

// The suit he has on.
export function worn(purse = readPurse()) {
  return has(purse.wearing, purse) ? purse.wearing : "hoplite";
}

export function wear(id) {
  const purse = readPurse();
  return has(id, purse) ? keep({ ...purse, wearing: id }) : purse;
}

// Buys it and puts it on. Nothing happens if it is his already or he cannot pay, so a
// second tap never pays twice and the coins never go below nothing.
export function buy(id) {
  const purse = readPurse(), suit = SUIT_PRICES.find((s) => s.id === id);
  if (!suit || has(id, purse) || purse.coins < suit.price) return false;
  keep({ ...purse, coins: purse.coins - suit.price, owned: [...purse.owned, id], wearing: id });
  return true;
}

// Is there a suit he has the coins for and has not bought?
export const canBuy = (purse = readPurse()) => SUIT_PRICES.some((s) => !purse.owned.includes(s.id) && purse.coins >= s.price);

export function beatWarlord() {
  const purse = readPurse();
  keep({ ...purse, warlords: purse.warlords + 1 });
}

export const axeUnlocked = (purse = readPurse()) => purse.warlords >= AXE_WARLORDS;

// What he has earned and has not been told of yet.
export const untold = (purse = readPurse()) => NEWS.filter((n) => purse.warlords >= n.warlords && !purse.told.includes(n.id));

export function tell(id) {
  const purse = readPurse();
  if (!purse.told.includes(id)) keep({ ...purse, told: [...purse.told, id] });
}

// A prize suit he has not yet seen in the shop.
const SEEN = `${PRIZE_SUIT.id}-seen`;
export const newPrize = (purse = readPurse()) => has(PRIZE_SUIT.id, purse) && !purse.told.includes(SEEN);
export const seenShop = () => newPrize() && tell(SEEN);

// The next suit to save for, and how far off it is. null: he has them all.
export function nextSuit(purse = readPurse()) {
  const suit = SUIT_PRICES.find((s) => !purse.owned.includes(s.id));
  return suit ? { name: suit.name, short: Math.max(0, suit.price - purse.coins) } : null;
}
