// The rules of a mission: who is waiting where, what has to be done, and when it is won.
// No drawing here (see StoryScene.js). war.story holds how far the mission has got.
import { arrive, arrowHit, BATTLE } from "../enemies/battle";
import { ENEMIES, HEALTH } from "../enemies/types";
import { surface } from "../level";
import { WARRIOR } from "../spartan/controller";
import { drop } from "../spartan/drops";

const WATCH = 270, WATCH_LOW = 95; // how far a guard sees you standing, and crouched
const NOTICES = 0.8; // seconds in view before they are sure
const TURNS = 3.6; // a watcher looks the other way this often
const EARS = { walk: 135, run: 320 }; // how near a sleeper hears you
export const CART_HITS = 3;

// Puts one of them on the road at x.
function place(war, kind, x, dir, extra) {
  arrive(war, x, 1, 1200, 1, kind);
  const foe = war.foes.at(-1);
  Object.assign(foe, { x, y: surface(x), dir, state: "stand", t: 0, walk: 0, ...extra });
  return foe;
}

// Things kept from him until the story hands them over.
const taken = (kind) => ({ id: `taken-${kind}`, kind, kept: true, x: -9999, y: 0, vx: 0, vy: 0, angle: 0, spin: 0, age: 0, bounces: 0 });

const SETUP = {
  burning: (war, start) => {
    war.story.goal = start + 3400;
    war.story.props = [260, 700, 1180, 1620, 2140, 2620, 3060].map((d, n) => ({ type: "hut", x: start + d, n })).concat({ type: "road", x: start + 3400 });
    war.story.waves = [{ at: 320, ahead: 1 }, { at: 1000, ahead: 1 }, { at: 1650, ahead: 1, behind: 1 }, { at: 2500, ahead: 1, behind: 1 }];
  },
  sword: (war, start, warrior) => {
    warrior.dropped = [taken("sword"), taken("case")];
    war.story.props = [{ type: "wreck", x: start + 620 }, { type: "fire", x: start + 780 }];
    place(war, "swordsman", start + 430, -1);
    war.story.more = 3;
  },
  camp: (war, start) => {
    war.story.goal = start + 880;
    war.story.props = [{ type: "tent", x: start + 470 }, { type: "fire", x: start + 600 }, { type: "tent", x: start + 1010 }, { type: "map", x: start + 880 }];
    place(war, "swordsman", start + 320, -1, { idle: "watch", seenFor: 0 });
    place(war, "swordsman", start + 540, -1, { idle: "sleep" });
    place(war, "swordsman", start + 760, 1, { idle: "watch", seenFor: 0 });
  },
  cart: (war, start) => {
    war.story.cart = { x: start + 640, hits: 0 };
    war.story.props = [{ type: "cart", x: start + 640 }];
    place(war, "swordsman", start + 500, -1);
    place(war, "spearman", start + 790, -1);
    war.story.more = 3;
  },
  bridge: (war, start) => {
    war.story.props = [{ type: "bridge", x: start + 520 }, { type: "lyra", x: start - 90 }];
    war.story.arrows = [];
    war.story.shoot = 4;
    const boss = place(war, "champion", start + 520, -1, {
      name: "Gatekeeper", health: 340, full: 340, state: "taunt", lasts: 1.6, special: 2,
      moves: { far: ["charge"], near: ["reap", "grab"] }, // fewer tricks than the Warlord
    });
    // and slower, with a lighter hand: the first giant anyone meets
    boss.power = { ...boss.power, damage: 9, shieldDamage: 5, speed: 95, windup: 0.72, recover: 0.95 };
  },
};

export function startMission(mission) {
  const start = mission.x;
  const war = { ...BATTLE, foes: [], blood: [], stains: [], debris: [], waves: [], dents: [], broken: [], spears: [], wait: 99 };
  war.story = { id: mission.id, start, t: 0, status: "play", objective: mission.goal, props: [], lowest: HEALTH };
  const warrior = { ...WARRIOR, dropped: [] };
  SETUP[mission.id](war, start, warrior);
  return { x: start, y: surface(start), war, warrior };
}

const living = (war) => war.foes.filter((f) => f.state !== "dead");

function win(story) {
  if (story.status === "play") Object.assign(story, { status: "won", wonAt: story.t });
}

// A guard who has seen or heard: the whole camp is up.
function alarm(war, story, x) {
  story.alarm = true;
  for (const f of war.foes) {
    if (!f.idle || f.state === "dead") continue;
    // a sleeper has to get to their feet first
    if (f.idle === "sleep") Object.assign(f, { state: "tumble", t: 1.2, fall: "back", push: 0, hop: 0 });
    f.idle = null;
  }
  place(war, "swordsman", x - 560, 1, { state: "walk", walk: 1 }); // and one comes running
}

function watch(war, story, him, dt) {
  const low = him.crouch > 0.5;
  for (const f of war.foes) {
    if (!f.idle || f.state === "dead") continue;
    // anything that hurts them without killing them wakes them
    if (f.health < f.full) return alarm(war, story, him.x);
    const gap = him.x - f.x;
    const far = Math.abs(gap);
    if (f.idle === "watch") {
      f.turns = (f.turns ?? TURNS * (f.id % 2 ? 1 : 0.6)) - dt;
      if (f.turns <= 0 && !f.seenFor) [f.dir, f.turns] = [-f.dir, TURNS];
      const sees = Math.sign(gap) === f.dir && far < (low ? WATCH_LOW : WATCH) && Math.abs(him.y - f.y) < 80;
      f.seenFor = Math.max(0, f.seenFor + (sees ? dt : -dt));
      // near enough to be trodden on, there is no doubt
      if (f.seenFor >= NOTICES || (!low && far < 55)) return alarm(war, story, him.x);
    } else if (!low && ((him.speed > 190 && far < EARS.run) || (him.speed > 30 && far < EARS.walk))) {
      return alarm(war, story, him.x);
    }
  }
}

const RULES = {
  burning: (war, warrior, story, him) => {
    const gone = him.x - story.start;
    story.waves = story.waves.filter((wave) => {
      if (gone < wave.at) return true;
      if (wave.ahead) place(war, "swordsman", him.x + 520, -1, { state: "walk", walk: 1 });
      if (wave.behind) place(war, "swordsman", him.x - 520, 1, { state: "walk", walk: 1 });
      return false;
    });
    story.objective = `Reach the old road: ${Math.max(0, Math.round((story.goal - him.x) / 40))} paces`;
    if (him.x >= story.goal) win(story);
  },
  sword: (war, warrior, story, him) => {
    const armed = !warrior.dropped.some((d) => d.kind === "sword");
    const first = war.foes[0];
    // the first good kick shakes the blade loose
    if (!story.loosed && first && warrior.action?.name === "kick" && first.state === "tumble") {
      story.loosed = true;
      first.unarmed = true;
      first.power = { ...first.power, damage: 4, shieldDamage: 4 };
      warrior.dropped = [...warrior.dropped.filter((d) => d.kind !== "sword"), drop("sword", { x: first.x, y: first.y, dir: 1 })];
    }
    story.objective = !story.loosed ? "Kick the raider (F) to knock the sword loose" : !armed ? "Pick up the sword" : "Beat the raiders";
    if (armed && !living(war).length) {
      if (story.more > 0) {
        story.more--;
        place(war, "swordsman", him.x + 560, -1, { state: "walk", walk: 1 });
        if (story.more === 0) place(war, "swordsman", him.x - 560, 1, { state: "walk", walk: 1 });
      } else win(story);
    }
  },
  camp: (war, warrior, story, him, dt) => {
    watch(war, story, him, dt);
    const up = living(war).filter((f) => !f.idle);
    story.objective = story.alarm ? (up.length ? "You are seen! Fight them off" : "Take the map") : "Steal the map. Crouch to stay unheard";
    if (him.x >= story.goal && !(story.alarm && up.length)) win(story);
  },
  cart: (war, warrior, story, him) => {
    if (!living(war).length && story.more > 0) {
      story.more--;
      place(war, "swordsman", him.x - 540, 1, { state: "walk", walk: 1 });
      if (story.more === 0) place(war, "spearman", him.x + 560, -1, { state: "walk", walk: 1 });
    }
    const guarded = living(war).length > 0;
    const { cart } = story;
    // each stroke of the sword at the cart counts once
    const stroke = warrior.action?.name === "sword" ? warrior.action : null;
    if (!stroke) story.struck = false;
    else if (!guarded && !story.struck && stroke.t > 0.14 && Math.abs(cart.x - him.x) < 170 && cart.hits < CART_HITS) {
      story.struck = true;
      story.cart = { ...cart, hits: cart.hits + 1 };
      war.quake = 0.2;
    }
    story.objective = guarded ? "Beat the guards" : story.cart.hits < CART_HITS ? `Break the lock with your sword (${story.cart.hits}/${CART_HITS})` : "Lyra is free!";
    if (story.cart.hits >= CART_HITS) win(story);
  },
  bridge: (war, warrior, story, him, dt) => {
    const boss = war.foes[0];
    const up = boss && boss.state !== "dead" && boss.state !== "yield";
    // Lyra looses an arrow every few seconds
    story.shoot -= dt;
    if (up && story.shoot <= 0 && boss.state !== "taunt") {
      story.shoot = 4;
      story.arrows = [...story.arrows, { id: war.next++, x: story.start - 70, y: surface(story.start - 70) + 135 }];
    }
    story.arrows = story.arrows
      .map((a) => ({ ...a, x: a.x + 900 * dt }))
      .filter((a) => {
        if (up && a.x >= boss.x - 30) {
          arrowHit(war, boss, 14, a.x - 200);
          return false;
        }
        return a.x < story.start + 1100;
      });
    story.objective = boss?.state === "yield" ? "Finish them: close in and press Sword" : "Bring down the Gatekeeper";
    if (boss?.state === "dead" && boss.t > 1.2) win(story);
    // the Gatekeeper's body may have been cleared away
    if (!boss) win(story);
  },
};

// Moves the mission on by one frame. him: { x, y, crouch, speed }.
export function updateMission(war, warrior, dt, him) {
  const story = war.story;
  story.t += dt;
  story.lowest = Math.min(story.lowest, warrior.health);
  if (story.status !== "play" || warrior.dead) return;
  RULES[story.id](war, warrior, story, him, dt);
}

// Which of the three stars were earned.
export function starsFor(war, warrior) {
  const { story, kills } = war;
  const healthy = (share) => warrior.health >= HEALTH * share;
  const whole = !warrior.dropped.some((d) => d.kind === "shield") && warrior.shield > 0;
  return {
    burning: [true, healthy(0.6), kills >= 6],
    sword: [true, healthy(0.6), story.wonAt <= 75],
    camp: [true, !story.alarm, war.foes.every((f) => f.state === "dead")],
    cart: [true, healthy(0.5), whole],
    bridge: [true, healthy(0.5), story.wonAt <= 120],
  }[story.id];
}

export const isBoss = (kind) => Boolean(ENEMIES[kind].tough);
