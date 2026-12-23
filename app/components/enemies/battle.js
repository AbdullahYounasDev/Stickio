// The rules of battle: enemies arrive, close in and strike; his blows and javelins land;
// health and shield wear down. No drawing here (see Swordsman.js and BattleScene.js).
import { surface, terrain, PIT } from "../level";
import { SWORD } from "../spartan/combos";
import { drop } from "../spartan/drops";
import { DAMAGE, ENEMIES, HEAL_ON_KILL, HEALTH, HEAVY } from "./types";

export const BATTLE = { foes: [], wait: 4, kills: 0, marks: [], next: 1 };

const FALL_TIME = 1.3; // a beaten enemy lies this long before he is gone

// A level, empty spot at or beyond x, so nobody appears inside a log or over a trench.
function footing(x, dir) {
  for (let n = 0; n < 30; n++, x += dir * 40) {
    const y = terrain(x);
    if ([-40, 0, 40].every((d) => surface(x + d) === y && terrain(x + d) === y)) return x;
  }
  return x;
}

const mark = (war, x, y, text, color) => war.marks.push({ id: war.next++, x, y, text, color, t: 0 });

// Takes health from an enemy, knocking him back.
function wound(war, foe, amount, from) {
  if (foe.state === "dead") return;
  foe.health -= amount;
  // A raised sword is not put off by a light stroke: block it, or hit him hard.
  const steady = foe.health > 0 && foe.state === "windup" && amount < HEAVY;
  foe.push = (Math.sign(foe.x - from) || 1) * (steady ? 25 : 60 + amount * 3);
  if (!steady) [foe.state, foe.t] = [foe.health <= 0 ? "dead" : "hurt", 0];
  mark(war, foe.x, foe.y + 190, `-${amount}`, "#fff3c4");
}

// His sword: who does this stroke reach, at this moment? Each enemy is hit once per stroke.
function swordBlows(war, warrior, x, y, dir) {
  const action = warrior.action;
  if (action?.name !== "sword") return;
  const { move, t, struck } = action;
  const at = t / SWORD[move].time;
  const hits = action.hits ?? [];
  let low = -20, high = 115; // how far behind and ahead the blade reaches

  if (move === "lunge") {
    if (at < 0.3 || at > 0.75) return;
    high = 125;
  } else if (move === "dive" || move === "fury") {
    if (!struck) return;
    [low, high] = move === "fury" ? [-230, 230] : [-60, 130];
  } else {
    if (at < SWORD[move].at || at > SWORD[move].at + 0.3) return;
    if (move === "spin") [low, high] = [-110, 120];
  }

  const reached = war.foes.filter((f) => {
    const ahead = (f.x - x) * dir;
    return f.state !== "dead" && !hits.includes(f.id) && ahead > low && ahead < high && Math.abs(f.y - y) < 110;
  });
  if (!reached.length) return;
  reached.forEach((f) => wound(war, f, DAMAGE[move], x));
  warrior.action = { ...action, hits: [...hits, ...reached.map((f) => f.id)] };
}

// Javelins in flight strike the first enemy in their path.
function javelinBlows(war, warrior) {
  warrior.flying = warrior.flying.filter((j) => {
    if (j.stuck) return true;
    const tip = j.x + Math.sign(j.vx) * 40;
    const foe = war.foes.find((f) => f.state !== "dead" && Math.abs(f.x - tip) < 34 && j.y > f.y && j.y < f.y + 195);
    if (foe) wound(war, foe, DAMAGE.javelin, j.x - j.vx);
    return !foe;
  });
}

// An enemy's blow lands on him, or on his shield.
function blow(war, warrior, foe, x, y, dir) {
  const kind = ENEMIES[foe.kind];
  const facing = Math.sign(foe.x - x) === dir;
  if (warrior.block > 0.6 && facing) {
    warrior.shield = Math.max(0, warrior.shield - kind.shieldDamage);
    warrior.blocked += 1;
    mark(war, x + dir * 50, y + 175, "BLOCK", "#ffd35a");
    foe.push = dir * 90; // he bounces off the bronze
    if (warrior.shield === 0) {
      warrior.dropped = [...warrior.dropped, { ...drop("shield", { x, y, dir }), broken: true }];
      warrior.block = 0;
      mark(war, x, y + 215, "SHIELD BROKEN", "#ff8a5c");
    }
    return;
  }
  warrior.health = Math.max(0, warrior.health - kind.damage);
  warrior.hurt = 0.35;
  mark(war, x, y + 200, `-${kind.damage}`, "#ff6a5c");
  if (warrior.action?.move !== "fury") warrior.action = null; // a hit breaks his stroke
  if (warrior.health === 0) Object.assign(warrior, { dead: true, action: null, trip: null, block: 0 });
}

function moveFoe(war, warrior, foe, dt, { x, y, dir }) {
  const kind = ENEMIES[foe.kind];
  const dx = x - foe.x;
  foe.t += dt;
  if (foe.state !== "dead") foe.dir = Math.sign(dx) || foe.dir;
  let step = foe.push;
  foe.push *= Math.exp(-9 * dt);
  foe.walk = 0;
  const near = Math.abs(dx) <= kind.reach;

  if (warrior.dead && foe.state !== "dead") {
    foe.state = "stand";
  } else if (foe.state === "walk" || foe.state === "stand") {
    const crowded = war.foes.some((o) => o !== foe && o.state !== "dead" && Math.abs(x - o.x) < Math.abs(dx) && Math.sign(x - o.x) === foe.dir && Math.abs(o.x - foe.x) < 60);
    if (near && Math.abs(y - foe.y) < 70) [foe.state, foe.t] = ["windup", 0];
    else if (!near && !crowded) {
      step += foe.dir * kind.speed;
      foe.walk = 1;
      foe.state = "walk";
    } else foe.state = "stand";
  } else if (foe.state === "windup" && foe.t >= kind.windup) {
    [foe.state, foe.t] = ["strike", 0];
    foe.swings += 1;
    // Step back or jump high and it cuts only air.
    if (Math.abs(dx) <= kind.reach + 25 && Math.abs(y - foe.y) < 80) blow(war, warrior, foe, x, y, dir);
  } else if (foe.state === "strike" && foe.t >= kind.strike) [foe.state, foe.t] = ["recover", 0];
  else if (foe.state === "recover" && foe.t >= kind.recover) [foe.state, foe.t] = ["stand", 0];
  else if (foe.state === "hurt" && foe.t >= 0.35) [foe.state, foe.t] = ["stand", 0];

  foe.x += step * dt;
  foe.cycle = (foe.cycle + (foe.walk * kind.speed * dt) / 78) % 1;
  const floor = surface(foe.x);
  if (floor > PIT) foe.y += (floor - foe.y) * (1 - Math.exp(-14 * dt)); // hops ledges and trenches
}

// Advances the battle by one frame. It changes `war` and `warrior`, which must be fresh copies.
export function updateBattle(war, warrior, dt, { x, y, facing, viewWidth }) {
  const dir = facing < 0 ? -1 : 1;
  warrior.hurt = Math.max(0, warrior.hurt - dt);
  war.marks = war.marks.map((m) => ({ ...m, t: m.t + dt })).filter((m) => m.t < 0.9);

  swordBlows(war, warrior, x, y, dir);
  javelinBlows(war, warrior);
  for (const foe of war.foes) moveFoe(war, warrior, foe, dt, { x, y, dir });

  for (const foe of war.foes) {
    if (foe.state === "dead" && !foe.counted) {
      foe.counted = true;
      war.kills += 1;
      if (!warrior.dead) warrior.health = Math.min(HEALTH, warrior.health + HEAL_ON_KILL);
    }
  }
  war.foes = war.foes.filter((f) => !(f.state === "dead" && f.t > FALL_TIME) && Math.abs(f.x - x) < 2400);

  // Reinforcements: one at first, later up to three at once.
  const alive = war.foes.filter((f) => f.state !== "dead").length;
  if (!warrior.dead && alive < Math.min(3, 1 + Math.floor(war.kills / 3))) {
    war.wait -= dt;
    if (war.wait <= 0) {
      const at = footing(x + dir * viewWidth * 0.62, dir);
      war.foes.push({ id: war.next++, kind: "swordsman", x: at, y: terrain(at), dir: -dir, health: ENEMIES.swordsman.health, state: "walk", t: 0, push: 0, walk: 1, cycle: 0, swings: 0 });
      war.wait = 3 + Math.random() * 4;
    }
  }
}
