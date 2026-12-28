// The first journey: he walks onto the road, and is taught one thing at a time while he plays.
// Rules only; menu/Hint.js shows them.

export const HINTS = ["move", "attack", "block"];
const LASTS = 6; // a hint goes by itself after this long
const GAP = 0.35; // and the next follows after this
const WALK = 2.4; // seconds of walking on
const WALK_TO = 420; // and no further than this, short of the first obstacle
const READ = 1; // the block hint is up this long before the first enemy may swing

// walk: seconds of the entrance left. next: which hint is up, or coming.
export const INTRO = { walk: WALK, next: 0, t: -GAP, moved: 0, released: false };

export const hintOf = (intro) => (intro && !intro.walk && intro.t >= 0 ? HINTS[intro.next] ?? null : null);

export function updateIntro(intro, keys, dt, x) {
  // one who attacks before being told to needs no telling
  if (keys.has("Strike") && intro.next < HINTS.indexOf("attack") + (hintOf(intro) === "attack" ? 0 : 1)) return { ...intro, walk: 0, next: HINTS.length, released: true };
  if (intro.walk) return { ...intro, walk: x >= WALK_TO ? 0 : Math.max(0, intro.walk - dt) };
  if (intro.next >= HINTS.length) return intro;

  let { next, t, moved, released } = intro;
  t += dt;
  const hint = hintOf({ ...intro, t });
  if (hint === "move" && (keys.has("ArrowLeft") || keys.has("ArrowRight"))) moved += dt;
  const done = hint && (t >= LASTS || (hint === "move" && moved > 0.35) || (hint === "attack" && keys.has("Strike")) || (hint === "block" && keys.has("Block") && t > 0.5));
  if (hint === "block" && (t >= READ || done)) released = true;
  if (done) [next, t] = [next + 1, -GAP];
  return { walk: 0, next, t, moved, released };
}
