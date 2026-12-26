// The stars won on each mission, kept in this browser.
const KEY = "stickio-story";

export function readStars() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function keepStars(id, earned) {
  const all = readStars();
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: Math.max(earned, all[id] ?? 0) }));
  } catch {}
}
