// The spearman's three powers, which they use by themself. Rules only.
//   far off: they charge behind their shield (block it, or jump over)
//   middle distance: they hurl their spear, and have none for a while (block it, or jump)
//   close: they sweep at the ankles (jump, or be thrown down)
import { untouchable } from "../spartan/weapons";
import { ceiling, surface } from "../level";
import { drop } from "../spartan/drops";
import { blow } from "./blows";

export const TELL = { charge: 0.55, throw: 0.65, sweep: 0.5 }; // how long each is shown coming
const BECOMES = { charge: "charge", throw: "hurl", sweep: "sweep" };
const REST = 4.5; // between one power and the next
const BARE = 4; // without a spear after throwing it
export const CHARGE_SPEED = 430;
const SPEAR_SPEED = 480, GRAVITY = 900;
const STAYS = 8, STAYS_IN_HIM = 3.5; // seconds a spear stays where it lodged
const MOST = 6;
const HAND = 155; // how high it leaves the hand
const BODY = 168, CROUCHED = 108; // how tall the man is, to a spear

export const LOCKED = ["charge", "hurl", "sweep", "stunned"]; // committed: they do not turn round

const go = (foe, state) => Object.assign(foe, { state, t: 0, hit: false });

// Returns how fast they move this frame, or null to leave them to what any enemy does.
export function spearMoves(war, warrior, foe, dt, him) {
  foe.special -= dt;
  foe.bare = Math.max(0, foe.bare - dt);
  if (warrior.dead) return null;
  const ahead = (him.x - foe.x) * foe.dir;
  const far = Math.abs(him.x - foe.x);
  const level = Math.abs(him.y - foe.y) < 80;

  if (foe.state === "stunned") {
    if (foe.t >= (foe.stunFor ?? 1.5)) go(foe, "stand");
    return 0;
  }
  if (foe.state === "block") {
    if (foe.t >= 0.25) go(foe, "stand");
    return 0;
  }
  if (foe.state === "walk" || foe.state === "stand") {
    foe.attack = "thrust";
    if (foe.lost.right) return null; // only a fist left
    if (foe.bare) {
      foe.state = "stand";
      return 0;
    }
    if (foe.special > 0 || !level || far >= 600) return null;
    const power = far < 180 ? "sweep" : far > 220 && far < 380 ? "throw" : far >= 380 ? "charge" : null;
    if (!power) return null;
    foe.attack = power;
    foe.special = REST + Math.random();
    go(foe, "windup");
    return 0;
  }
  if (foe.state === "windup" && TELL[foe.attack]) {
    if (foe.t >= TELL[foe.attack]) {
      go(foe, BECOMES[foe.attack]);
      foe.swings += 1;
    }
    return 0;
  }
  if (foe.state === "charge") {
    foe.walk = 1;
    if (!foe.hit && Math.abs(him.y - foe.y) < 45 && ahead > -20 && ahead < 105) {
      foe.hit = true;
      blow(war, warrior, foe, him, { force: 1.5 });
      foe.push = -foe.dir * 320; // the blow stops the run, and they spring back
      go(foe, "recover");
      return 0;
    }
    if (foe.t > 1.2 || ahead < -130) go(foe, "recover");
    return foe.dir * CHARGE_SPEED;
  }
  if (foe.state === "hurl") {
    if (!foe.hit && foe.t >= 0.08) {
      foe.hit = true;
      foe.bare = BARE;
      war.spears = [...war.spears, hurled(war.next++, foe, warrior, him)].slice(-MOST);
    }
    if (foe.t >= 0.3) go(foe, "recover");
    return 0;
  }
  if (foe.state === "sweep") {
    if (!foe.hit && foe.t >= 0.08) {
      foe.hit = true;
      if (ahead > 0 && ahead < 205 && him.y - foe.y < 30) blow(war, warrior, foe, him, { low: true });
    }
    if (foe.t >= 0.35) go(foe, "recover");
    return 0;
  }
  return null;
}

// Thrown where the man is now, so that it arcs down on him: move, and it flies on into the ground.
function hurled(id, foe, warrior, him) {
  const x = foe.x + foe.dir * 40, y = foe.y + HAND;
  const flight = Math.max(0.35, Math.min(0.85, Math.abs(him.x - x) / SPEAR_SPEED));
  // now and then they go for the head, if there is a helmet on it
  const aim = !warrior.dropped.some((d) => d.kind === "helmet") && Math.random() < 0.4 ? 152 : 72;
  return { id, x, y, vx: (him.x - x) / flight, vy: (him.y + aim - y + (GRAVITY * flight ** 2) / 2) / flight, t: 0, in: null, power: foe.power };
}

// What a spear's point has struck, if anything. His own side it passes by.
function struck(warrior, him, x, y) {
  const tall = him.crouch > 0.5 ? CROUCHED : BODY;
  if (!warrior.dead && Math.abs(x - him.x) < 24 && y >= him.y - 4 && y <= him.y + tall) return "him";
  const under = ceiling(x);
  if (y >= under && y <= under + 46) return "wood"; // a trap hanging over the road
  return y <= surface(x) ? "ground" : null;
}

// High on the head it only takes the helmet off, and he is furious.
function knocksHelmet(warrior, spear, him, y) {
  const worn = !warrior.dropped.some((d) => d.kind === "helmet");
  if (!worn || him.crouch > 0.5 || warrior.block > 0.6 || y - him.y < 128 || warrior.dead || warrior.action?.name === "zeus" || untouchable(warrior)) return false;
  warrior.dropped = [...warrior.dropped, drop("helmet", { x: him.x, y: him.y, dir: -Math.sign(spear.vx) })];
  warrior.annoyed = 1.6;
  warrior.storm = 0;
  warrior.health = Math.max(1, warrior.health - 4);
  return true;
}

// Where it lodges in him, or in his shield: kept relative to him, so that it goes where he goes.
function lodge(war, warrior, spear, him, x, y) {
  const facing = Math.sign(spear.x - spear.vx - him.x) === him.dir;
  // a raised shield covers him to the knee, and all of him when he is down behind it
  const shielded = warrior.block > 0.6 && facing && (him.crouch > 0.5 || y - him.y > 45);
  const from = { x: him.x - Math.sign(spear.vx) * 200, power: spear.power, lost: {} };
  const hit = blow(war, warrior, from, him, { force: 1.3, from: from.x, under: !shielded });
  if (!hit) return null; // nothing can touch him just now
  if (hit === "turned") return "turned";
  const angle = (Math.atan2(spear.vx, spear.vy) * 180) / Math.PI;
  return { ...spear, t: 0, in: { ox: (x - him.x) * him.dir, oy: y - him.y, angle: angle * him.dir, shield: hit === "shield" } };
}

// Spears in the air, stuck in the world, and stuck in him.
export function updateSpears(war, warrior, dt, him) {
  war.spears = war.spears.flatMap((old) => {
    const s = { ...old, t: old.t + dt };
    if (s.in) {
      // it drops out when he goes down, or after a moment
      if (s.t > STAYS_IN_HIM || warrior.dead || warrior.trip?.kind === "fall") return [];
      const low = him.crouch > 0.5 ? CROUCHED - 20 : BODY;
      return [{ ...s, x: him.x + s.in.ox * him.dir, y: him.y + Math.min(s.in.oy, low), angle: s.in.angle * him.dir }];
    }
    if (s.stuck) return s.t > STAYS ? [] : [s];
    // in short steps, so that it never passes through anything
    const steps = Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 10) || 1;
    let { x, y, vy } = s;
    for (let n = 0; n < steps; n++) {
      vy -= (GRAVITY * dt) / steps;
      x += (s.vx * dt) / steps;
      y += (vy * dt) / steps;
      const what = struck(warrior, him, x, y);
      const angle = (Math.atan2(s.vx, vy) * 180) / Math.PI;
      if (what === "him" && !s.spent && knocksHelmet(warrior, s, him, y)) {
        // off the bronze and tumbling away
        return [{ ...s, x, y, vx: s.vx * 0.3, vy: 260, spent: true, angle }];
      }
      if (what === "him" && !s.spent) {
        const lodged = lodge(war, warrior, { ...s, vy }, him, x, y);
        // struck out of the air by the shield
        if (lodged === "turned") return [{ ...s, x, y, vx: -s.vx * 0.4, vy: 330, spent: true, angle }];
        if (lodged) return [{ ...lodged, x, y, angle: lodged.in.angle * him.dir }];
      } else if (what && what !== "him") return [{ ...s, x, y, vy, angle, stuck: true, t: 0 }];
    }
    return s.t > 4 ? [] : [{ ...s, x, y, vy, angle: (Math.atan2(s.vx, vy) * 180) / Math.PI }];
  });
}
