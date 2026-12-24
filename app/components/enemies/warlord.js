// The Warlord's mind. He is not a swordsman with more health: he guards and blocks, waits
// for his moment, and has four attacks. Rules only; Swordsman.js draws him.
//
// cleave  an ordinary swing
// crush   every third swing: twice as hard, a shield only half stops it
// leap    from a distance he jumps on you: get out from under him, or jump
// wave    he splits the ground and the break runs at you: jump it
//
// While he stands or walks his axe is up and turns blows and javelins aside, until enough of
// them break his guard. Mid-swing he shrugs off most of a blow. His real openings are as he
// recovers, and while his guard is broken.
import { PIT, surface } from "../level";
import { ULTIMATES } from "../spartan/combos";
import { blow, dent, mark } from "./blows";
import { spurt } from "./gore";
import { ENEMIES } from "./types";

export const LEAP_TIME = 0.66;
export const IMPACT_AT = 0.2; // seconds into his swing that the axe arrives
// How far ahead of him the axe really sweeps (measured from the drawing), and how far off
// he begins a swing.
export const REACH = 238;
const SWINGS_FROM = 200;
const TURN = 0.55; // he is slow to come round: get behind him
const GUARD_HOLDS = 3; // blocked blows before the guard breaks
const STUNNED = 1.9;
export const WAVE = { speed: 430, lasts: 1.5 };

export const speak = (foe, key) => (foe.say = { text: ENEMIES[foe.kind].says[key], t: 0 });
const enter = (foe, state) => Object.assign(foe, { state, t: 0 });
const boast = (foe, lasts) => Object.assign(foe, { state: "taunt", t: 0, lasts });
const windupOf = (foe) => (foe.combo ? 0.26 : foe.attack === "leap" ? 0.5 : foe.attack === "wave" ? 0.75 : foe.power.windup * (foe.crush ? 1.7 : 1));

// Badly hurt, he can no longer stop a javelin, so that one can bring him to his knees.
export const spearable = (foe) => foe.health <= foe.full * (ENEMIES[foe.kind].spearAt ?? 0);

// Does he turn this blow aside? how: the stroke, or "javelin".
export function parry(war, warrior, foe, how, from) {
  if (!ENEMIES[foe.kind].tough || ULTIMATES.has(how)) return false;
  if (how === "javelin" && spearable(foe)) return false;
  const proud = foe.state === "taunt" || foe.state === "entrance";
  const ready = ["walk", "stand", "block"].includes(foe.state) && Math.sign(from - foe.x) === foe.dir;
  if (!proud && !ready) return false;
  foe.parries += 1;
  if (proud) return true; // no one interrupts his challenge
  // a dive from above, or the last stroke of a run, beats twice as hard on the guard
  foe.guard += how === "dive" || warrior.fury >= 5 ? 2 : 1;
  if (foe.guard >= GUARD_HOLDS) {
    foe.guard = 0;
    enter(foe, "stunned");
    mark(war, foe.x, foe.y + 260, "GUARD BROKEN", "#ffd35a");
  } else {
    enter(foe, "block");
    mark(war, foe.x, foe.y + 250, "BLOCKED", "#cfd8e6");
  }
  return true;
}

// The moments that show who he is: his rage and his triumph.
function temper(warrior, foe) {
  if (warrior.dead) {
    if (!foe.gloated) {
      foe.gloated = true;
      boast(foe, 2.2);
      speak(foe, "victory");
    }
  } else if (!foe.enraged && foe.health <= foe.full / 2 && ["walk", "stand", "recover", "block", "hurt"].includes(foe.state)) {
    // half beaten, he fights like a cornered bull
    foe.enraged = true;
    foe.power = { ...foe.power, speed: foe.power.speed * 1.35, windup: foe.power.windup * 0.8, recover: foe.power.recover * 0.75 };
    boast(foe, 0.9);
    speak(foe, "rage");
  }
}

export function updateWarlord(war, warrior, foe, dt, him, place) {
  const { x, y, dir } = him;
  const dx = x - foe.x;
  const far = Math.abs(dx);
  const floor = surface(foe.x);
  foe.t += dt;
  foe.rest -= dt;
  foe.special -= dt;
  foe.snap = Math.max(0, foe.snap - dt);
  foe.walk = 0;
  if (foe.say && (foe.say = { ...foe.say, t: foe.say.t + dt }).t > 2.4) foe.say = null;
  if (!["dead", "leap", "entrance", "yield"].includes(foe.state)) {
    temper(warrior, foe);
    // once he has begun a blow he is committed to it, whichever way you go
    const behind = dx * foe.dir < 0;
    foe.turning = behind && ["walk", "stand", "taunt", "block", "hurt"].includes(foe.state) ? (foe.turning ?? 0) + dt : 0;
    if (foe.turning >= TURN) [foe.dir, foe.turning] = [Math.sign(dx), 0];
  }
  let step = foe.push;
  foe.push *= Math.exp(-9 * dt);

  if (foe.state === "entrance") {
    // he drops out of the sky and the ground shakes
    foe.vy -= 1500 * dt;
    foe.y += foe.vy * dt;
    if (foe.y <= floor) {
      foe.y = floor;
      war.quake = 0.6;
      dent(war, foe.x, foe.y, 105);
      boast(foe, 1.8);
      speak(foe, "arrive");
    }
    return;
  }

  if (foe.state === "dead") {
    // the neck of a beheaded man jets for a moment
    if (foe.executed && foe.t < 1.5 && Math.random() < dt * 55) spurt(war, foe.x + foe.dir * 24, foe.y + 128 - Math.max(0, foe.t - 0.8) * 120, foe.dir * (Math.random() < 0.5 ? 1 : -1), 3, 1.5);
  } else if (foe.state === "taunt") {
    if (foe.t >= foe.lasts) enter(foe, "stand");
  } else if (warrior.dead) {
    foe.state = "stand";
  } else if (foe.state === "yield") {
    // on his knees; the clock stops while the finishing blow is on its way
    if (foe.doomed) foe.t = Math.min(foe.t, ENEMIES[foe.kind].yieldFor - 0.01);
    if (foe.t >= ENEMIES[foe.kind].yieldFor) {
      foe.health = foe.full * ENEMIES[foe.kind].rises;
      foe.special = 3;
      boast(foe, 1.2);
      speak(foe, "risen");
    }
  } else if (foe.state === "stunned") {
    if (foe.t >= STUNNED) enter(foe, "stand");
  } else if (foe.state === "block") {
    if (foe.t >= 0.3) enter(foe, "stand");
  } else if (foe.state === "walk" || foe.state === "stand") {
    if (dx * foe.dir < 0) foe.state = "stand"; // still coming round to you
    else if (foe.special <= 0 && far > 240 && far < 560) {
      foe.attack = foe.lastSpecial === "leap" ? "wave" : "leap";
      foe.lastSpecial = foe.attack;
      foe.special = foe.enraged ? 3.2 : 5;
      foe.crush = false;
      enter(foe, "windup");
    } else if (foe.rest <= 0 && far <= SWINGS_FROM && Math.abs(y - foe.y) < 70) {
      foe.crush = (foe.swings + 1) % ENEMIES[foe.kind].crushEvery === 0;
      foe.attack = foe.crush ? "crush" : "cleave";
      enter(foe, "windup");
    } else if (far > place + 8) {
      step += foe.dir * foe.power.speed;
      foe.walk = 1;
      foe.state = "walk";
    } else foe.state = "stand"; // axe up, watching
  } else if (foe.state === "windup" && foe.t >= windupOf(foe)) {
    foe.swings += 1;
    foe.hit = false;
    if (foe.attack === "leap") {
      // he jumps at where you are now; move, and he lands on nothing
      Object.assign(foe, { fromX: foe.x, toX: x - foe.dir * 55 });
      enter(foe, "leap");
    } else enter(foe, "strike");
  } else if (foe.state === "leap") {
    const u = Math.min(1, foe.t / LEAP_TIME);
    const landing = surface(foe.toX) > PIT ? surface(foe.toX) : floor;
    foe.x = foe.fromX + (foe.toX - foe.fromX) * u;
    foe.y = landing + Math.sin(Math.PI * u) * 210;
    if (u >= 1) {
      war.quake = 0.45;
      dent(war, foe.x, landing, 115);
      foe.slams += 1;
      if (Math.abs(x - foe.x) < 150 && y - foe.y < 45) blow(war, warrior, foe, him, { heavy: true });
      Object.assign(foe, { state: "strike", t: IMPACT_AT, hit: true });
    }
    return;
  } else if (foe.state === "strike") {
    if (!foe.hit && foe.t >= IMPACT_AT) {
      foe.hit = true;
      if (foe.attack === "wave") {
        war.quake = 0.25;
        foe.slams += 1;
        war.waves = [...war.waves, { id: war.next++, x: foe.x + foe.dir * 70, y: foe.y, dir: foe.dir, t: 0, spent: false }];
      } else {
        if (foe.crush) {
          war.quake = 0.3;
          dent(war, foe.x + foe.dir * 150, floor, 65);
        }
        const reach = REACH + (foe.crush ? 15 : 0);
        // step back or jump high and it cuts only air
        if ((x - foe.x) * foe.dir > -60 && Math.abs(x - foe.x) <= reach && Math.abs(y - foe.y) < (foe.crush ? 45 : 80)) blow(war, warrior, foe, him, { heavy: foe.crush });
      }
    }
    if (foe.t >= 0.34) {
      // every other cut comes straight back at you a second time
      foe.combo = foe.attack === "cleave" && !foe.combo && foe.swings % 2 === 1 && far <= REACH && dx * foe.dir > 0;
      enter(foe, foe.combo ? "windup" : "recover");
    }
  } else if (foe.state === "recover" && foe.t >= foe.power.recover) {
    foe.rest = foe.enraged ? 0.45 : 0.9;
    enter(foe, "stand");
  } else if (foe.state === "hurt" && foe.t >= 0.35) enter(foe, "stand");

  // room to be seen: he gives ground when you walk into him
  if (["walk", "stand", "block", "taunt", "recover"].includes(foe.state) && far < 100 && Math.abs(y - foe.y) < 70) step -= (Math.sign(dx) || foe.dir) * 120;

  foe.x += step * dt;
  foe.cycle = (foe.cycle + (foe.walk * foe.power.speed * dt) / 100) % 1;
  if (floor > PIT) foe.y += (floor - foe.y) * (1 - Math.exp(-14 * dt));
}

// The breaks running along the ground. Jump them, or take them on the shield.
export function updateWaves(war, warrior, dt, him) {
  war.waves = war.waves
    .map((w) => {
      const wave = { ...w, t: w.t + dt, x: w.x + w.dir * WAVE.speed * dt };
      const passed = (w.x - him.x) * (wave.x - him.x) <= 0;
      if (!wave.spent && passed && !warrior.dead) {
        wave.spent = true;
        const owner = war.foes.find((f) => f.kind === "champion");
        if (owner && him.y - wave.y < 40) blow(war, warrior, owner, him, { from: w.x - w.dir * 10 });
      }
      return wave;
    })
    .filter((w) => w.t < WAVE.lasts);
}
