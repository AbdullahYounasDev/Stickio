// His coins, kept in this browser. Saved the moment they are earned, so that closing the tab
// loses nothing. Missing or broken data counts as an empty purse; where the browser will not
// save, they are kept for as long as the page is open.
import { DAILY, SUIT_PRICES } from "./prices";

const KEY = "stickio-coins";
let held = null; // the purse, once the browser has refused to save it

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const clean = (saved) => {
  const purse = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  return { ...purse, coins: whole(purse.coins), day: typeof purse.day === "string" ? purse.day : "", owned: Array.isArray(purse.owned) ? purse.owned : [] };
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

// The next suit to save for, and how far off it is. null: he has them all.
export function nextSuit(purse = readPurse()) {
  const suit = SUIT_PRICES.find((s) => !purse.owned.includes(s.id));
  return suit ? { name: suit.name, short: Math.max(0, suit.price - purse.coins) } : null;
}
