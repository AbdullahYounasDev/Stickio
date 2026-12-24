// The spearman's three powers, which they use by themself. Rules only.
//   far off: they charge behind their shield (block it, or jump over)
//   middle distance: they hurl their spear, and have none for a while (block it, or jump)
//   close: they sweep at the ankles (jump, or be thrown down)
import { blow } from "./blows";

const TELL = { charge: 0.55, throw: 0.65, sweep: 0.5 }; // how long each is shown coming
const BECOMES = { charge: "charge", throw: "hurl", sweep: "sweep" };
const REST = 4.5; // between one power and the next
const BARE = 4; // without a spear after throwing it
const CHARGE_SPEED = 430, SPEAR_SPEED = 560;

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
    if (foe.t >= 1.5) go(foe, "stand");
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
      war.spears = [...war.spears, { id: war.next++, x: foe.x + foe.dir * 50, y: foe.y, dir: foe.dir, t: 0, power: foe.power }];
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

// Spears in the air.
export function updateSpears(war, warrior, dt, him) {
  war.spears = war.spears
    .map((s) => ({ ...s, t: s.t + dt, x: s.x + s.dir * SPEAR_SPEED * dt }))
    .filter((s) => {
      const tip = s.x + s.dir * 60;
      const reached = (tip - him.x) * s.dir >= -25 && (tip - him.x) * s.dir < 40;
      if (reached && !warrior.dead && Math.abs(him.y - s.y) < 60) {
        blow(war, warrior, { x: s.x, power: s.power, lost: {} }, him, { force: 1.3, from: s.x - s.dir * 200 });
        return false;
      }
      return s.t < 1.6;
    });
}
