// The best he has ever done, kept in this browser.
const KEY = "stickio-best";

export function readBest() {
  try {
    return { kills: 0, level: 1, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { kills: 0, level: 1 };
  }
}

export function keepBest(kills, level) {
  const best = readBest();
  if (kills <= best.kills && level <= best.level) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ kills: Math.max(kills, best.kills), level: Math.max(level, best.level) }));
  } catch {}
}

// The first journey teaches; it is over once its first enemy is beaten. Someone who has
// played before is not taught again unless they ask (Settings).
const INTRO = "stickio-intro", HINT = "stickio-hint-";
const ONCE = ["step", "keep", "run", "guard", "take", "hurl", "bounce", "zeus"]; // the hints shown one time only

export function isFirstJourney() {
  try {
    const saved = localStorage.getItem(INTRO);
    return saved === "again" || (saved === null && !readBest().kills);
  } catch {
    return false;
  }
}

export function introDone() {
  try { localStorage.setItem(INTRO, "done"); } catch {}
}

// Has this hint not been shown yet? learnt: and now it has.
export function isNew(hint) {
  try { return !localStorage.getItem(HINT + hint); } catch { return true; }
}

export function learnt(hint) {
  try { localStorage.setItem(HINT + hint, "seen"); } catch {}
}

export function showHintsAgain() {
  try {
    localStorage.setItem(INTRO, "again");
    ONCE.forEach((hint) => localStorage.removeItem(HINT + hint));
  } catch {}
}
