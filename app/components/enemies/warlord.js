// The Warlord's mind. He is not a swordsman with more health: he guards and blocks, waits
// for his moment, and has many attacks. Rules only; Swordsman.js draws him.
//
// cleave  an ordinary swing
// crush   every third swing: twice as hard, a shield only half stops it
// leap    from a distance he jumps on you: get out from under him, or jump
// wave    he splits the ground and the break runs at you: jump it
// charge  horns down, he runs through you: jump him
// reap    two great cuts, one each way, stepping in: shield, or step out; then he is winded
// grab    he lunges, lifts you and throws you: no shield helps. Move, jump, or kick him first
// hurl    he throws the axe and it comes back: sit under it, both ways
// roar    drives you back and calls two of his men
//
// While he stands or walks his axe is up and turns blows and javelins aside, until enough of
// them break his guard. Mid-swing he shrugs off most of a blow. His real openings are as he
// recovers, and while his guard is broken.
import { BREAKS, untouchable } from "../spartan/weapons";
import { easeChampion, strideOf } from "./championMotion";
import { stonesBetween } from "../spartan/stones";
import { ceiling, PIT, surface, terrain } from "../level";
import { ZEUS } from "../spartan/zeus";
import { ULTIMATES } from "../spartan/combos";
import { blow, dent } from "./blows";
import { fling, spurt } from "./gore";
import { ENEMIES } from "./types";

export const LEAP_TIME = 0.66;
export const IMPACT_AT = 0.2; // seconds into his swing that the axe arrives
// How far ahead of him the axe really sweeps (measured from the drawing), and how far off
// he begins a swing.
export const REACH = 238;
const SWINGS_FROM = 200;
const TURN = 0.55; // he is slow to come round: get behind him
const RUN_FROM = 260, RUN_UNTIL = 40, RUN = 2.4; // from far off he runs you down
export const CHARGE = { speed: 540, lasts: 1.3, past: 230 }; // horns down, until well beyond you
export const REAP = { cuts: [0.2, 0.72], lasts: 1.05, reach: 235, winded: 1.1 };
export const GRAB = { speed: 430, lasts: 0.3, reach: 150, holds: 0.7, hold: 88 };
export const HURL = { lasts: 1.6, reach: 540, height: 166 };
export const ROAR = { at: 0.25, lasts: 1, reach: 340 };
const FROM_FAR = ["charge", "leap", "hurl", "wave"]; // taken in turn, so none comes twice running
const UP_CLOSE = ["reap", "grab", "roar"];
const WINDUPS = { leap: 0.5, wave: 0.75, charge: 0.7, reap: 0.55, grab: 0.55, hurl: 0.75, roar: 0.45 };
// begun, these are seen through
const COMMITTED = ["charge", "reap", "grab", "hold", "toss", "hurl", "roar", "hop"];
// Held off at the spear's length for this long, he grows likely to charge or leap.
const POKED = { from: 135, to: 270, after: 3, chance: 0.75 };
const GUARD_HOLDS = 3; // blocked blows before the guard breaks
const STUNNED = 1.9;
export const WAVE = { speed: 430, lasts: 1.5 };

const enter = (foe, state) => Object.assign(foe, { state, t: 0 });
const boast = (foe, lasts) => Object.assign(foe, { state: "taunt", t: 0, lasts });
const windupOf = (foe) => (foe.combo ? 0.26 : WINDUPS[foe.attack] ?? foe.power.windup * (foe.crush ? 1.7 : 1));

// Badly hurt, he can no longer stop a javelin, so that one can bring him to his knees.
export const spearable = (foe) => foe.health <= foe.full * (ENEMIES[foe.kind].spearAt ?? 0);

// Does he turn this blow aside? how: the stroke, or "javelin".
export function parry(war, warrior, foe, how, from) {
  const { tough, blocks } = ENEMIES[foe.kind];
  if (!(tough || blocks) || ULTIMATES.has(how) || foe.shieldless) return false;
  if (how === "javelin" && spearable(foe)) return false;
  const proud = foe.state === "taunt" || foe.state === "entrance";
  // a shield turns only what comes from the front, and only while there is an arm to hold it
  const ready = ["walk", "stand", "block"].includes(foe.state) && Math.sign(from - foe.x) === foe.dir && !foe.lost.left;
  if (!proud && !ready) return false;
  foe.parries += 1;
  // hammering at his guard: he notices
  foe.spam = (foe.age ?? 0) - (foe.parried ?? -9) < 1.3 ? (foe.spam ?? 0) + 1 : 1;
  foe.parried = foe.age ?? 0;
  if (proud) return true; // no one interrupts his challenge
  // the heavy weapons are not simply turned by a shield of hide and wicker
  if (!tough && (BREAKS.shatter.includes(how) || BREAKS.open.includes(how))) {
    const away = -foe.dir;
    war.cracked = { id: (war.cracked?.id ?? 0) + 1, x: foe.x + foe.dir * 30, y: foe.y + 100, gone: BREAKS.shatter.includes(how) };
    foe.push = away * BREAKS.push;
    foe.guard = 0;
    if (BREAKS.shatter.includes(how)) {
      foe.shieldless = true;
      fling(war, "wicker", foe.x + foe.dir * 30, foe.y + 80, away * 180, 320, away);
      enter(foe, "block");
    } else {
      foe.stunFor = BREAKS.lasts;
      enter(foe, "stunned");
    }
    return true;
  }
  // a dive from above, or the last stroke of a run, beats twice as hard on the guard
  foe.guard += how === "dive" || warrior.fury >= 5 ? 2 : 1;
  if (foe.guard >= GUARD_HOLDS) {
    foe.guard = 0;
    foe.stunFor = undefined;
    enter(foe, "stunned");
  } else {
    enter(foe, "block");
  }
  return true;
}

// The moments that show who he is: his rage and his triumph.
function temper(warrior, foe) {
  if (warrior.dead) {
    if (!foe.gloated) {
      foe.gloated = true;
      boast(foe, 2.2);
    }
  } else if (!foe.enraged && foe.health <= foe.full / 2 && ["walk", "stand", "recover", "block", "hurt"].includes(foe.state)) {
    // half beaten, he fights like a cornered bull
    foe.enraged = true;
    foe.power = { ...foe.power, speed: foe.power.speed * 1.35, windup: foe.power.windup * 0.8, recover: foe.power.recover * 0.75 };
    boast(foe, 0.9);
  }
}

const BODY = 1.38 * 0.75; // how much larger than his legs' own units he is drawn

export function updateWarlord(war, warrior, foe, dt, him, place) {
  const from = foe.x;
  think(war, warrior, foe, dt, him, place);
  // His feet keep pace with the ground he really covers, forwards or back.
  const moved = (foe.x - from) * foe.dir;
  const grounded = ["walk", "stand", "block", "taunt", "charge", "grab", "reap"].includes(foe.state);
  foe.walk = grounded && Math.abs(moved) > 20 * dt ? 1 : 0;
  const stride = foe.cycle;
  if (foe.walk) {
    const step = Math.sign(moved) * Math.min(Math.abs(moved) / (strideOf(foe.rushing) * BODY), 2.1 * dt);
    foe.cycle = (foe.cycle + step + 1) % 1;
  }
  // every running footfall shakes the ground
  if (foe.rushing && Math.floor(stride * 2) !== Math.floor(foe.cycle * 2)) war.quake = Math.max(war.quake, 0.08);
  easeChampion(foe, dt);
}

function think(war, warrior, foe, dt, him, place) {
  const { x, y, dir } = him;
  const dx = x - foe.x;
  const far = Math.abs(dx);
  const floor = surface(foe.x);
  foe.t += dt;
  foe.rest -= dt;
  foe.special -= dt;
  foe.snap = Math.max(0, foe.snap - dt);
  foe.walk = 0;
  const ran = foe.rushing;
  foe.rushing = false;
  // small things on the road do not trouble him: they break under his boots
  if (foe.state !== "dead") {
    for (const stone of stonesBetween(foe.x - 45, foe.x + 45)) {
      if (Math.abs(stone.y - foe.y) > 30 || war.broken.some((b) => b.id === stone.id)) continue;
      war.broken = [...war.broken.slice(-40), stone];
      warrior.spent = [...warrior.spent.slice(-40), stone.id]; // and can trip no one after
    }
  }
  if (!["dead", "leap", "entrance", "yield", ...COMMITTED].includes(foe.state)) {
    temper(warrior, foe);
    // once he has begun a blow he is committed to it, whichever way you go
    const behind = dx * foe.dir < 0;
    foe.turning = behind && ["walk", "stand", "taunt", "block", "hurt"].includes(foe.state) ? (foe.turning ?? 0) + dt : 0;
    if (foe.turning >= TURN) [foe.dir, foe.turning] = [Math.sign(dx), 0];
  }
  // how long he has been kept at arm's length by the spear (it fades when you come in or leave)
  const held = warrior.weapon === "spear" && far >= POKED.from && far <= POKED.to;
  foe.poked = Math.max(0, Math.min(POKED.after, (foe.poked ?? 0) + (held ? dt : -dt * 2)));
  // interrupted while his axe was in the air: it is his again
  if (war.axe && foe.state !== "hurl") [war.axe, foe.thrown] = [null, false];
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
    // He is finished from the side he faces, on level ground: he staggers to some if need
    // be, and kneels facing it.
    else if (!foe.settled && foe.y <= floor + 4) {
      foe.spot ??= kneelingSpot(foe);
      const gap = foe.spot - foe.x;
      foe.x += Math.sign(gap) * Math.min(Math.abs(gap), 380 * dt);
      if (Math.abs(foe.spot - foe.x) < 1) {
        [foe.x, foe.settled] = [foe.spot, true]; // exactly there: a hair off may be on the edge of a jar
        if (!level(foe.x, foe.y, foe.dir) && level(foe.x, foe.y, -foe.dir)) foe.dir = -foe.dir;
      }
    }
    if (foe.t >= ENEMIES[foe.kind].yieldFor) {
      foe.health = foe.full * ENEMIES[foe.kind].rises;
      foe.special = 3;
      boast(foe, 1.2);
    }
  } else if (foe.state === "stunned") {
    if (foe.t >= (foe.stunFor ?? STUNNED)) enter(foe, "stand");
  } else if (foe.state === "winded") {
    if (foe.t >= REAP.winded) enter(foe, "stand");
  } else if (foe.state === "block") {
    if (foe.spam >= 2 && far <= SWINGS_FROM && foe.t >= 0.12) {
      // enough of that: he takes hold of you
      [foe.spam, foe.attack, foe.crush] = [0, "grab", false];
      enter(foe, "windup");
    } else if (foe.t >= 0.3) enter(foe, "stand");
  } else if (foe.state === "walk" || foe.state === "stand") {
    if (foe.poked >= POKED.after && far >= POKED.from && far <= POKED.to && Math.abs(y - foe.y) < 70 && dx * foe.dir > 0) {
      // (not every time: now and then he bides another moment)
      if (Math.random() < POKED.chance) {
        foe.answers = (foe.answers ?? 0) + 1;
        Object.assign(foe, { poked: 0, attack: foe.answers % 2 ? "charge" : "leap", crush: false, special: foe.enraged ? 3 : 4.5 });
        enter(foe, "windup");
      } else foe.poked = POKED.after - 1;
    }
    else if (dx * foe.dir < 0) foe.state = "stand"; // still coming round to you
    else if (dodges(warrior, foe, x)) {
      Object.assign(foe, { fromX: foe.x, fromY: foe.y, toX: foe.x + foe.dir * 90 });
      enter(foe, "hop");
    }
    else if (foe.special <= 0 && ((far > 240 && far < 640) || (far <= SWINGS_FROM && foe.rest <= 0 && Math.abs(y - foe.y) < 70))) {
      // what suits the distance, each in its turn
      const [list, count] = far > 240 ? [FROM_FAR, "far"] : [UP_CLOSE, "near"];
      foe.attack = list[(foe[count] ?? 0) % list.length];
      foe[count] = (foe[count] ?? 0) + 1;
      foe.special = foe.enraged ? 3 : 4.5;
      foe.crush = false;
      enter(foe, "windup");
    } else if (foe.rest <= 0 && far <= SWINGS_FROM && Math.abs(y - foe.y) < 70) {
      foe.crush = (foe.swings + 1) % ENEMIES[foe.kind].crushEvery === 0;
      foe.attack = foe.crush ? "crush" : "cleave";
      enter(foe, "windup");
    } else if (far > place + 8) {
      foe.rushing = far > (ran ? place + RUN_UNTIL : RUN_FROM);
      step += foe.dir * foe.power.speed * (foe.rushing ? RUN : 1);
      foe.walk = 1;
      foe.state = "walk";
    } else {
      foe.state = "stand"; // axe up, watching
    }
  } else if (foe.state === "windup" && foe.t >= windupOf(foe)) {
    foe.swings += 1;
    foe.hit = false;
    if (foe.attack === "leap") {
      // he jumps at where you are now; move, and he lands on nothing
      Object.assign(foe, { fromX: foe.x, fromY: foe.y, toX: x - foe.dir * 135 });
      enter(foe, "leap");
    } else if (foe.attack === "charge") {
      foe.dir = Math.sign(dx) || foe.dir;
      enter(foe, "charge");
    } else if (foe.attack === "hurl") {
      foe.thrown = true;
      war.axe = { from: foe.x, x: foe.x, y: foe.y + HURL.height, dir: foe.dir, t: 0, turn: 0, met: 0 };
      enter(foe, "hurl");
    } else if (["reap", "grab", "roar"].includes(foe.attack)) enter(foe, foe.attack);
    else enter(foe, "strike");
  } else if (foe.state === "charge") {
    // nothing on the road stops him: only you can get out of his way
    const next = foe.x + foe.dir * CHARGE.speed * dt;
    step += foe.dir * CHARGE.speed;
    foe.walk = 1;
    foe.rushing = true;
    const gap = (x - next) * foe.dir; // the horns and axe reach well ahead of him
    if (!foe.hit && gap > 20 && gap < 175 && y - foe.y < 45) {
      foe.hit = true;
      blow(war, warrior, foe, him, { heavy: true, great: true, from: x - foe.dir * 10 });
    }
    if (foe.hit || (next - x) * foe.dir > CHARGE.past || foe.t >= CHARGE.lasts) {
      foe.push = foe.dir * (foe.hit ? -140 : 320); // pulls up short, or skids past
      enter(foe, "recover");
    }
  } else if (foe.state === "reap") {
    // a step into each cut
    const cut = REAP.cuts.findIndex((at) => foe.t >= at - 0.14 && foe.t < at + 0.02);
    if (cut >= 0 && far > 140) step += foe.dir * 220;
    const due = REAP.cuts.filter((at) => foe.t >= at).length;
    if (due > (foe.cuts ?? 0)) {
      foe.cuts = due;
      const ahead = (x - foe.x) * foe.dir;
      if (ahead > -60 && ahead <= REAP.reach && Math.abs(y - foe.y) < 80) blow(war, warrior, foe, him, { great: due === 2, driven: true });
    }
    if (foe.t >= REAP.lasts) {
      foe.cuts = 0;
      foe.guard = 0;
      enter(foe, "winded"); // blowing hard: now is the time
    }
  } else if (foe.state === "grab") {
    step += foe.dir * GRAB.speed;
    const ahead = (x - foe.x) * foe.dir;
    if (ahead > 0 && ahead < GRAB.reach && Math.abs(y - foe.y) < 55 && seize(warrior, foe)) enter(foe, "hold");
    else if (foe.t >= GRAB.lasts) {
      foe.push = foe.dir * 200; // stumbling on past empty air
      enter(foe, "recover");
    }
  } else if (foe.state === "hold") {
    if (foe.t >= GRAB.holds) {
      // and away you go
      warrior.knock = null;
      blow(war, warrior, foe, him, { heavy: true, great: true, under: true, from: x - foe.dir * 10 });
      enter(foe, "toss");
    }
  } else if (foe.state === "toss") {
    if (foe.t >= 0.5) enter(foe, "recover");
  } else if (foe.state === "hurl") {
    if (!war.axe) {
      foe.thrown = false;
      enter(foe, "recover");
    }
  } else if (foe.state === "roar") {
    if (!foe.hit && foe.t >= ROAR.at) {
      foe.hit = true;
      war.quake = 0.4;
      if (far < ROAR.reach && !warrior.knock && !untouchable(warrior) && !["execute", "impale", "zeus"].includes(warrior.action?.name)) {
        const guarded = warrior.block > 0.6 && Math.sign(foe.x - x) === dir;
        warrior.knock = { kind: guarded ? "slide" : "stagger", t: 0, dir: Math.sign(x - foe.x) || foe.dir };
      }
      // his men come running; in practice he stays alone
      if (!war.practice && !war.foes.some((f) => f !== foe && f.state !== "dead")) war.summon = 2;
    }
    if (foe.t >= ROAR.lasts) enter(foe, "stand");
  } else if (foe.state === "hop") {
    // over the javelin
    const u = Math.min(1, foe.t / 0.5);
    foe.x = foe.fromX + (foe.toX - foe.fromX) * u;
    const down = surface(foe.toX) > PIT ? surface(foe.toX) : floor;
    foe.y = foe.fromY + (down - foe.fromY) * u + Math.sin(Math.PI * u) * 170;
    if (u >= 1) {
      war.quake = 0.2;
      enter(foe, "stand");
    }
    return;
  } else if (foe.state === "leap") {
    const u = Math.min(1, foe.t / LEAP_TIME);
    const landing = surface(foe.toX) > PIT ? surface(foe.toX) : floor;
    foe.x = foe.fromX + (foe.toX - foe.fromX) * u;
    // from the ground he left to the ground he is making for, with no jolt at either end
    foe.y = foe.fromY + (landing - foe.fromY) * u + Math.sin(Math.PI * u) * 150;
    if (u >= 1) {
      war.quake = 0.45;
      dent(war, foe.x, landing, 115);
      foe.slams += 1;
      if (Math.abs(x - foe.x) < 175 && y - foe.y < 45) blow(war, warrior, foe, him, { heavy: true, great: true });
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
        if ((x - foe.x) * foe.dir > -60 && Math.abs(x - foe.x) <= reach && Math.abs(y - foe.y) < (foe.crush ? 45 : 80)) blow(war, warrior, foe, him, { heavy: foe.crush, great: foe.crush, driven: true });
      }
    }
    if (foe.t >= 0.34) {
      // every other cut comes straight back at you a second time
      foe.combo = foe.attack === "cleave" && !foe.combo && foe.swings % 2 === 1 && far <= REACH && dx * foe.dir > 0;
      enter(foe, foe.combo ? "windup" : "recover");
    }
  } else if (foe.state === "recover" && foe.t >= foe.power.recover) {
    // cornered, he strings them together: up to three before he draws breath
    foe.chain = foe.enraged && (foe.chain ?? 0) < 2 ? (foe.chain ?? 0) + 1 : 0;
    foe.rest = foe.chain ? 0 : foe.enraged ? 0.35 : 0.4;
    if (foe.chain) foe.special = 0;
    enter(foe, "stand");
  } else if (foe.state === "hurt" && foe.t >= 0.35) enter(foe, "stand");

  // room to be seen: he gives ground when you walk into him
  if (["walk", "stand", "block", "taunt", "recover", "hurt", "stunned", "winded", "windup", "strike"].includes(foe.state) && far < 132 && Math.abs(y - foe.y) < 70) step -= (Math.sign(dx) || foe.dir) * (foe.state === "stunned" || foe.state === "winded" ? 90 : 230); // quicker than you walk

  foe.x += step * dt;
  if (floor <= PIT) return;
  if (foe.y > floor + 40) {
    // caught in the air, or walked off a ledge: he falls like the weight he is
    foe.drop = (foe.drop ?? 0) - 2200 * dt;
    foe.y = Math.max(floor, foe.y + foe.drop * dt);
    if (foe.y === floor) war.quake = Math.max(war.quake, 0.25);
  } else {
    foe.drop = 0;
    foe.y += (floor - foe.y) * (1 - Math.exp(-14 * dt));
  }
}

// Is the ground on that side as high as this, where the one finishing him must stand?
export const level = (x, y, side) => [138, 160, 182].every((d) => Math.abs(surface(x + side * d) - y) <= 40);

// Clear ground: no jar, block or stone under him, and nothing hung over him, so that he
// never seems to kneel on air.
const AROUND = [-60, -40, -20, 0, 20, 40, 60];
export const bare = (x) => {
  const y = terrain(x);
  return AROUND.every((d) => surface(x + d) === terrain(x + d) && Math.abs(terrain(x + d) - y) <= 24 && ceiling(x + d) === Infinity) && !stonesBetween(x - 60, x + 60).length;
};
// Room for the hero to come down beside him (spartan/zeus.js: stand), on one side of him.
export const footed = (x, side) => [-20, 0, 20].every((d) => surface(x + side * ZEUS.stand + d) === terrain(x + side * ZEUS.stand + d)) && Math.abs(terrain(x + side * ZEUS.stand) - surface(x)) < 24;

// The nearest such place, a short walk at most: he must stay where he can be seen.
export function kneelingSpot(foe) {
  // (ledges and level ground beside him are given up before clear ground is)
  for (const [drop, beside, landing, most] of [[40, true, true, 420], [140, true, true, 420], [140, false, true, 420], [140, false, false, 420], [200, false, false, 700]]) {
    for (let step = 0; step <= most; step += 5) {
      for (const way of step ? [-foe.dir, foe.dir] : [1]) {
        const x = foe.x + way * step;
        if (!bare(x)) continue;
        const y = surface(x);
        const road = [0.25, 0.5, 0.75].every((u) => surface(foe.x + way * step * u) > PIT);
        if (y > PIT && road && Math.abs(y - foe.y) <= drop && (!beside || level(x, y, 1) || level(x, y, -1)) && (!landing || footed(x, 1) || footed(x, -1))) return x;
      }
    }
  }
  return foe.x;
}

// Cornered and not yet weak enough to be speared, he jumps a javelin now and then.
function dodges(warrior, foe, x) {
  if (!foe.enraged || spearable(foe) || (foe.age ?? 0) - (foe.hopped ?? -9) < 4) return false;
  const coming = warrior.flying.some((j) => {
    const soon = (foe.x - j.x) / j.vx;
    return !j.stuck && soon > 0.1 && soon < 0.3 && Math.abs(foe.x - x) > 150;
  });
  if (coming) foe.hopped = foe.age;
  return coming;
}

// Takes hold of him, if he can be taken hold of.
function seize(warrior, foe) {
  const busy = warrior.dead || untouchable(warrior) || (warrior.knock && warrior.knock.kind !== "slide") || ["execute", "impale"].includes(warrior.action?.name) || ULTIMATES.has(warrior.action?.move);
  if (busy) return false;
  Object.assign(warrior, { action: null, trip: null, knock: { kind: "held", t: 0, dir: foe.dir, at: foe.x + foe.dir * GRAB.hold } });
  return true;
}

// His axe in flight: out, spinning, and home again. Sit, and it passes over.
export function updateAxe(war, warrior, dt, him) {
  if (!war.axe) return;
  const axe = { ...war.axe, t: war.axe.t + dt, turn: war.axe.turn + war.axe.dir * 1100 * dt };
  const u = axe.t / HURL.lasts;
  const x = axe.from + axe.dir * (60 + HURL.reach * Math.sin(Math.PI * Math.min(1, u)));
  const passes = u < 0.5 ? 1 : 2; // going, and coming back
  const owner = war.foes.find((f) => f.kind === "champion");
  if (owner && axe.met < passes && (axe.x - him.x) * (x - him.x) <= 0 && !warrior.dead) {
    axe.met = passes;
    const over = (him.crouch ?? 0) > 0.5 || Math.abs(him.y + HURL.height - axe.y) > 100;
    if (!over) blow(war, warrior, owner, him, { from: him.x - Math.sign(x - axe.x) * 10, driven: true });
  }
  axe.x = x;
  war.axe = u >= 1 ? null : axe;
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
        if (owner && him.y - wave.y < 40) blow(war, warrior, owner, him, { from: w.x - w.dir * 10, great: true });
      }
      return wave;
    })
    .filter((w) => w.t < WAVE.lasts);
}
