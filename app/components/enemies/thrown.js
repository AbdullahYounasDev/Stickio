// A weapon that has left his hand, frame by frame. It goes out, stops, and comes back; in
// or, the Aegis, glances from one enemy to the next. In its full power it visits every enemy
// in sight on one curved path. It always comes home:
// it flies over whatever stands in the way, and if the way is somehow too long it is simply
// in his hand again. Only if he dies does it fall and lie. Rules only.
import { PIT, surface } from "../level";
import { CATCH } from "../spartan/catch";
import { RICOCHET, STORM_PATH, WEAPONS } from "../spartan/weapons";
import { DAMAGE, ENEMIES } from "./types";

const HAND = 118; // how high above his feet it leaves and returns
const clear = (x, y, over) => (surface(x) > PIT ? Math.max(y, surface(x) + over) : y);
const living = (f) => f.state !== "dead" && f.state !== "yield";
const size = (f) => ENEMIES[f.kind].size;

// struck(foe, how, from): harm done to him. him: { x, y, viewWidth }.
export function updateThrown(war, warrior, dt, him, struck) {
  let w = warrior.thrown;
  if (!w) return;
  const rules = WEAPONS[w.kind].throws;
  const shield = w.kind === "aegis";
  if (warrior.dead && w.phase !== "drop") w = { ...w, phase: "drop", vy: 0 };
  const caught = () => {
    warrior.thrown = null;
    // the hammer has weight: how long the catch is seen, and from where it came
    const great = !shield && w.phase === "storm";
    warrior.caught = shield ? rules.catch : great ? CATCH.great : CATCH.time;
    warrior.great = great;
    warrior.catchAim = [w.x - him.x, w.y - him.y - HAND];
    war.caught = { id: war.next++, kind: w.kind, x: him.x, y: him.y + HAND, great };
    war.quake = Math.max(war.quake, great ? 0.26 : 0.16);
  };
  // every enemy its path crossed since the last frame, however far apart the frames are
  const crossed = (from, to, y, done) => war.foes
    .filter((f) => living(f) && !done.includes(f.id) && f.x > Math.min(from, to) - 34 * size(f) && f.x < Math.max(from, to) + 34 * size(f) && y > f.y - 20 && y < f.y + 190 * size(f))
    .sort((a, b) => Math.abs(a.x - from) - Math.abs(b.x - from));

  if (w.phase === "drop") {
    const floor = surface(w.x) > PIT ? surface(w.x) : him.y;
    const vy = w.y > floor ? (w.vy ?? 0) - 1500 * dt : 0;
    const y = Math.max(floor, w.y + vy * dt);
    warrior.thrown = { ...w, vy, y, landed: y === floor };
    return;
  }

  // Glancing from one to the next: first the nearest ahead, then the nearest to that one.
  if (w.phase === "bounce") {
    const t = w.t + dt;
    const fresh = war.foes.filter((f) => living(f) && !w.met.includes(f.id));
    let target = fresh.find((f) => f.id === w.target);
    if (!target && w.met.length < rules.most) {
      const first = !w.met.length;
      target = fresh
        .filter((f) => (first ? (f.x - w.x) * w.dir > -20 && Math.abs(f.x - w.x) < rules.reach : Math.abs(f.x - w.x) < rules.hop))
        .sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0];
    }
    if (!target || t > 2) {
      // no one to glance off: it flies out on its own, or turns for home
      warrior.thrown = { ...w, t: 0, phase: w.met.length || t > 2 ? "back" : "out" };
      return;
    }
    const dx = target.x - w.x, dy = target.y + 108 * size(target) - w.y;
    const far = Math.hypot(dx, dy);
    const step = rules.speed * dt;
    if (far <= step + 20) {
      struck(target, "discus", w.x);
      warrior.thrown = { ...w, x: target.x, y: target.y + 108 * size(target), t: 0, met: [...w.met, target.id], target: null };
      return;
    }
    const x = w.x + (dx / far) * step;
    warrior.thrown = { ...w, x, y: clear(x, w.y + (dy / far) * step, 46), t, target: target.id };
    return;
  }

  if (w.phase === "out") {
    const step = rules.speed * dt;
    const x = w.x + w.dir * step;
    const y = clear(x, w.from, 62);
    const met = [...w.met];
    // (a shield that found no one to glance off strikes no one on the way out either)
    for (const f of shield ? [] : crossed(w.x, x, y, met)) {
      if (met.length >= rules.most) break;
      met.push(f.id);
      struck(f, "fling", w.x - w.dir * 30);
    }
    const gone = w.gone + step;
    const done = met.length >= rules.most || gone >= rules.far;
    warrior.thrown = { ...w, x, y, met, gone, t: done ? 0 : w.t + dt, phase: done ? "hang" : "out" };
    return;
  }

  if (w.phase === "hang") {
    const t = w.t + dt;
    warrior.thrown = t < rules.hang ? { ...w, t } : { ...w, t: 0, phase: "back" };
    return;
  }

  if (w.phase === "back") {
    const t = w.t + dt;
    const dx = him.x - w.x, dy = him.y + HAND - w.y;
    const far = Math.hypot(dx, dy);
    const step = (rules.back + rules.quicken * t) * dt;
    const home = far <= step + 26 || t > rules.longest;
    const x = home ? him.x : w.x + (dx / far) * step;
    let y = home ? him.y + HAND : w.y + (dy / far) * step;
    if (!home && far > 120) y = clear(x, y, 46);
    const met = [...w.back];
    for (const f of shield ? [] : crossed(w.x, x, y, met)) {
      met.push(f.id);
      struck(f, "flingBack", w.x);
    }
    if (home) return caught();
    warrior.thrown = { ...w, x, y, t, back: met, homing: t };
    return;
  }

  // The full power. Its path is chosen as it leaves his hand: those ahead, nearest first,
  // then those behind, farthest first, so that it ends coming back to him.
  let { route } = w;
  if (!route) {
    const seen = war.foes.filter((f) => living(f) && Math.abs(f.x - him.x) < him.viewWidth * STORM_PATH.sight);
    const ahead = (f) => (f.x - him.x) * w.dir;
    route = [...seen.filter((f) => ahead(f) >= 0).sort((a, b) => ahead(a) - ahead(b)), ...seen.filter((f) => ahead(f) < 0).sort((a, b) => ahead(a) - ahead(b))].map((f) => f.id);
  }
  const stops = route.length ? route.length : 1;
  // the hammer's stops are evenly spaced; the Aegis goes quicker at every one
  const leg = (n) => (shield ? Math.max(RICOCHET.least, RICOCHET.first * RICOCHET.quicker ** n) : STORM_PATH.time / (stops + 1));
  const upTo = (n) => Array.from({ length: n }, (_, i) => leg(i)).reduce((a, b) => a + b, 0);
  const t = w.t + dt;
  const hand = { x: him.x, y: him.y + HAND };
  const at = [...(w.at ?? [])]; // where each was found, kept in case he is gone
  const mark = (n) => {
    if (n >= stops) return hand;
    const f = war.foes.find((foe) => foe.id === route[n]);
    if (f) at[n] = { x: f.x, y: f.y + 110 * size(f) };
    return at[n] ?? { x: him.x + w.dir * 260, y: him.y + HAND };
  };
  // (a slow frame may pass more than one: each still gets its blow)
  let next = w.next ?? 0;
  for (; next < stops && t >= upTo(next + 1); next++) {
    const f = war.foes.find((foe) => foe.id === route[next]);
    mark(next);
    if (f && living(f)) {
      struck(f, shield ? "ricochet" : "forge", mark(next - 1 < 0 ? stops : next - 1).x);
      if (shield) war.ricochet = { id: war.next++, count: next + 1, x: f.x, y: f.y + 108 * size(f) };
      if (next === route.length - 1) war.lastBlow = { id: war.next++ };
    }
  }
  if (t >= upTo(stops + 1)) return caught();
  let n = 0;
  while (n < stops && t >= upTo(n + 1)) n++;
  const from = n ? mark(n - 1) : w.start, to = mark(n);
  const u = Math.min(1, (t - upTo(n)) / leg(n));
  const bow = (shield ? 46 : 120) * (n % 2 ? -0.35 : 1); // high and low by turns (the Aegis flies flatter)
  const x = from.x + (to.x - from.x) * u;
  const y = clear(x, from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * bow, 30);
  // (on the last leg of its path it is coming home)
  warrior.thrown = { ...w, x, y, t, next, route, at, homing: next >= Math.max(1, route.length) ? (w.homing ?? 0) + dt : 0 };
}
