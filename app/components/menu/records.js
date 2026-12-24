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
