// Mission 1, "The Burning Night": a story that is partly watched and partly played.
// It goes through the phases below in turn. In a watched phase the player has no control
// (story.allow is empty); in a played one only the keys in story.allow are obeyed.
//
//   home    the last quiet minute with Myra          watched
//   walk    out to Father at the door                played
//   father  what the Sun Shield is for               watched
//   attack  the sky turns orange                     watched
//   fight   bare hands and boots                     played, and cannot be won
//   fallen  Myra taken, Father's last words          watched
//   escape  badly hurt, hiding from the searchers    played
//   end     the cart, and the answer too late        watched
import { HEALTH } from "../enemies/types";
import LINES from "./lines.json";
import { place } from "./place";

const ALL_WALK = ["ArrowLeft", "ArrowRight"];
const PAUSE_AFTER = 0.45; // a breath between one line and the next

// Places, measured from where the mission starts.
export const DOOR = 240, FATHER = 470, ROAD = 2150;
export const COVERS = [640, 990, 1340, 1690]; // carts and fallen walls to sit behind
const HIDDEN = 70; // sitting this near cover, he cannot be seen
const SIGHT = 280, SIGHT_LOW = 150, NOTICES = 0.9;
const NEAR = 190, COMES_FROM = 520, SEARCH = 95; // when a searcher appears, from how far, how fast
const KICKS_NEEDED = 4, FIGHT_LASTS = 16;

export const say = (story, ...ids) => story.queue.push(...ids);
const talking = (story) => story.talk || story.queue.length > 0;

// The line being spoken: it ends by itself, or at a tap. "Skip" drops the rest.
function speak(story, keys, dt) {
  const skip = keys.delete("Skip");
  const next = keys.delete("Next");
  if (skip) [story.queue, story.talk] = [[], null];
  if (story.talk) {
    story.talk = { ...story.talk, t: story.talk.t + dt };
    if (next || story.talk.t >= story.talk.secs + PAUSE_AFTER) story.talk = null;
  }
  if (!story.talk && story.queue.length) {
    const id = story.queue.shift();
    story.talk = { id, ...LINES[id], t: 0 };
  }
}

const actor = (story, who) => story.actors.find((a) => a.who === who);
const set = (story, who, change) => (story.actors = story.actors.map((a) => (a.who === who ? { ...a, ...change } : a)));
// Moves an actor towards a spot; true once there.
function walkTo(story, who, x, speed, dt) {
  const a = actor(story, who);
  const gap = x - a.x;
  const there = Math.abs(gap) <= speed * dt;
  set(story, who, there ? { x, walking: false } : { x: a.x + Math.sign(gap) * speed * dt, dir: Math.sign(gap), walking: true });
  return there;
}

// Moves one of the enemy by the story's hand.
function march(foe, x, speed, dt) {
  const gap = x - foe.x;
  if (Math.abs(gap) <= speed * dt) return true;
  foe.x += Math.sign(gap) * speed * dt;
  foe.dir = Math.sign(gap);
  foe.walk = 1;
  foe.cycle = (foe.cycle + dt * 1.5) % 1;
  return false;
}

// zoom: how close the camera comes. focus: the spot it holds on; without one it follows him.
const enter = (story, phase, change = {}) => Object.assign(story, { phase, pt: 0, step: 0, allow: [], move: 0, zoom: 1.2, focus: null, ...change });

export function setup(war, start, warrior) {
  Object.assign(warrior, {
    plain: true, // his house clothes: no weapon, no armour, nothing
    dropped: ["sword", "shield", "helmet", "case"].map((kind) => ({ id: `none-${kind}`, kind, kept: true, x: -9999, y: 0, vx: 0, vy: 0, angle: 0, spin: 0, age: 0, bounces: 0 })),
    javelins: 0,
  });
  Object.assign(war.story, {
    queue: [], talk: null, caught: false, sky: "night", burning: false, fade: false, objective: "",
    actors: [
      { who: "myra", x: start + 95, dir: -1, shield: true },
      { who: "father", x: start + FATHER, dir: -1, shield: "sun" },
    ],
    props: [{ type: "house", x: start }, ...[640, 980, 1330, 1700].map((d, n) => ({ type: "hut", x: start + d + 90, n }))],
  });
  enter(war.story, "home", { zoom: 1.75, focus: start + 70 });
  say(war.story, "ask", "notnow", "mustsay", "tomorrow", "always", "walkwith");
}

const PHASES = {
  home: (war, warrior, story, him) => {
    story.face = 1;
    // she puts the little shield down when he will not answer
    if (story.talk?.id === "always") set(story, "myra", { shield: "down" });
    if (!talking(story)) {
      enter(story, "walk", { allow: ALL_WALK, zoom: 1.45 });
      story.objective = "Go to the door and find your father";
    }
  },
  walk: (war, warrior, story, him) => {
    if (him.x >= story.start + FATHER - 110) {
      enter(story, "father", { face: 1, zoom: 1.75, focus: story.start + FATHER - 55 });
      story.objective = "";
      say(story, "look", "gold", "nothing", "told", "hear");
    }
  },
  father: (war, warrior, story) => {
    if (!talking(story)) {
      enter(story, "attack", { face: 1, burning: true, sky: "fire", zoom: 1.2, focus: story.start + 400 });
      war.quake = 0.6;
      set(story, "father", { dir: 1 });
      say(story, "orange", "raiders", "takethem", "getaway");
    }
  },
  attack: (war, warrior, story, him, dt) => {
    // Myra runs in while two of them come up the road
    walkTo(story, "myra", story.start + 40, 150, dt);
    walkTo(story, "father", story.start + DOOR + 30, 130, dt);
    if (story.step === 0) {
      story.step = 1;
      for (const [n, x] of [1150, 1330].entries()) place(war, "swordsman", story.start + x, -1, { idle: "still", id: war.next++, slot: n });
    }
    for (const f of war.foes) march(f, him.x + 230 + (f.slot ?? 0) * 130, 190, dt);
    if (!talking(story)) {
      enter(story, "fight", { allow: [...ALL_WALK, "Kick", "ArrowDown", "ArrowUp"], kicks: war.booted ?? 0, zoom: 1.3 });
      story.objective = "Kick them back! (F)";
      for (const f of war.foes) Object.assign(f, { idle: null, power: { ...f.power, damage: 5, shieldDamage: 0, speed: 100, windup: 0.75, recover: 0.9 } });
    }
  },
  fight: (war, warrior, story, him) => {
    // however well he fights, there are too many, and he is not armed
    warrior.health = Math.max(45, warrior.health);
    for (const f of war.foes) f.health = Math.max(30, f.health);
    const kicks = (war.booted ?? 0) - story.kicks;
    if (kicks >= 2 && story.step === 0) {
      story.step = 1;
      place(war, "swordsman", him.x + 420, -1, { state: "walk", walk: 1 });
    }
    if (kicks >= KICKS_NEEDED || story.pt > FIGHT_LASTS || warrior.health <= 45) {
      story.fought = kicks >= 3;
      // a blow he never sees, from behind
      warrior.knock = { kind: "fall", dir: 1, t: 0 };
      warrior.action = null;
      war.quake = 0.5;
      enter(story, "fallen", { fade: false, zoom: 1.5, focus: him.x + 90 });
      story.objective = "";
      say(story, "staydown", "help", "no", "listen", "takeit", "onlygold", "toolate");
      for (const f of war.foes) Object.assign(f, { idle: "still", state: "stand", t: 0, hit: false });
    }
  },
  fallen: (war, warrior, story, him, dt) => {
    warrior.health = 24;
    if (!warrior.knock) warrior.beaten = true;
    story.face = 1;
    const [taker] = war.foes.filter((f) => f.state !== "dead");
    const myra = actor(story, "myra");
    // the rest draw off, so that he and his father are left to be seen
    war.foes.filter((f) => !f.warlordInStory && f !== taker).forEach((f, n) => {
      if (march(f, him.x + 340 + n * 95, 170, dt)) f.dir = -1;
    });
    // one of them goes for Myra and carries her away up the road
    if (taker && !myra.gone) {
      if (myra.carried) {
        if (march(taker, him.x + 900, 150, dt)) set(story, "myra", { gone: true });
        set(story, "myra", { x: taker.x, dir: taker.dir });
      } else if (march(taker, myra.x + 20, 260, dt)) set(story, "myra", { carried: true, shield: true });
    }
    const late = ["listen", "takeit", "onlygold"].includes(story.talk?.id) || story.step > 0;
    if (late) {
      story.step = Math.max(1, story.step);
      walkTo(story, "father", him.x + 135, 90, dt);
      set(story, "father", { dir: -1, kneel: true });
    }
    if (story.talk?.id === "toolate" || story.step === 2) {
      if (story.step !== 2) {
        story.step = 2;
        war.quake = 0.4;
        set(story, "father", { dead: true, kneel: false, shield: false });
        place(war, "champion", him.x + 560, -1, { idle: "still", id: war.next++, warlordInStory: true });
      }
      const lord = war.foes.find((f) => f.warlordInStory);
      Object.assign(story, { zoom: 1.2, focus: him.x + 150 });
      if (lord) march(lord, him.x + 260, 130, dt);
    }
    if (!talking(story)) {
      story.fade = true;
      story.dark = (story.dark ?? 0) + dt;
      if (story.dark > 1.3) {
        // when he wakes, they have gone on to search the village
        war.foes = [];
        war.spears = [];
        const x = story.start + 420;
        story.warp = x;
        story.safe = x;
        story.actors = [{ who: "father", x: story.start + DOOR, dir: -1, dead: true }];
        story.props = [...story.props, ...COVERS.map((d, n) => ({ type: n % 2 ? "wall" : "haycart", x: story.start + d })), { type: "road", x: story.start + ROAD - 150 }];
        Object.assign(story, { passed: [], warned: false });
        warrior.beaten = false;
        warrior.limp = true;
        enter(story, "escape", { allow: [...ALL_WALK, "ArrowDown"], fade: false, sky: "fire", slow: 0.62, zoom: 1.15 });
        say(story, "stayLow");
      }
    }
  },
  escape: (war, warrior, story, him, dt) => {
    warrior.health = 24;
    const at = him.x - story.start;
    const cover = COVERS.findIndex((d) => Math.abs(at - d) < HIDDEN);
    const low = him.crouch > 0.5;
    story.hidden = low && cover >= 0;
    if (story.step === 0) {
      // as he nears the next hiding place, one of them comes down the road, searching
      const next = COVERS.findIndex((d, n) => !story.passed.includes(n));
      if (next >= 0 && !war.foes.length && at > COVERS[next] - NEAR) {
        place(war, "swordsman", story.start + COVERS[next] + COMES_FROM, -1, { idle: "watch", seenFor: 0, id: war.next++, post: next });
        if (!story.warned) say(story, "coming");
        story.warned = true;
      }
      for (const f of war.foes) {
        const gap = him.x - f.x;
        const sees = !story.hidden && Math.sign(gap) === f.dir && Math.abs(gap) < (low ? SIGHT_LOW : SIGHT);
        // walking into one of them is as bad as being seen
        f.seenFor = Math.max(0, f.seenFor + (sees || (!story.hidden && Math.abs(gap) < 45) ? dt : -dt));
        // he stops to stare when something catches his eye
        if (!f.seenFor) march(f, story.start - 200, SEARCH, dt);
        if (f.seenFor >= NOTICES) {
          story.step = 1;
          story.caught = true;
          story.pt = 0;
          story.allow = [];
          say(story, "there");
        }
        // gone by: that stretch of road is behind them both
        if (f.x < Math.min(him.x, story.start + COVERS[f.post]) - 320) story.passed = [...story.passed, f.post];
      }
      war.foes = war.foes.filter((f) => !story.passed.includes(f.post));
    }
    const coming = war.foes.length > 0 && war.foes[0].x > him.x - 90;
    story.objective = story.hidden ? (coming ? "Hidden. Stay down until they pass" : "Go on") : coming ? "Get behind cover and sit (↓)" : "Escape up the road";
    // caught: back to the last place he was safe, to try again
    if (story.step === 1 && story.pt > 1.2) {
      story.fade = true;
      if (story.pt > 2.2) {
        story.warp = story.safe;
        war.foes = [];
        Object.assign(story, { step: 0, fade: false, allow: [...ALL_WALK, "ArrowDown"] });
        say(story, "again");
      }
      return;
    }
    if (story.hidden) story.safe = story.start + COVERS[cover] - 60;
    if (him.x >= story.start + ROAD) {
      war.foes = [];
      enter(story, "end", { face: 1, zoom: 1.6, focus: story.start + ROAD + 130 });
      story.objective = "";
      story.actors = [{ who: "myra", x: story.start + ROAD + 210, dir: -1, shield: true, inCart: true }];
      story.props = [...story.props, { type: "wagon", x: story.start + ROAD + 210 }];
      say(story, "cart", "youare", "gone");
    }
  },
  end: (war, warrior, story, him, dt) => {
    // she holds her little shield up as the cart takes her away
    const away = story.pt * 34;
    set(story, "myra", { x: story.start + ROAD + 210 + away, shield: "up" });
    story.props = story.props.map((p) => (p.type === "wagon" ? { ...p, x: story.start + ROAD + 210 + away } : p));
    if (!talking(story)) {
      story.fade = true;
      story.title = "Who is behind you?";
      story.dark = (story.step += dt);
      if (story.step > 3.5) {
        warrior.health = HEALTH; // the stars for this one are not about health
        return true;
      }
    }
  },
};

// One frame of the mission. Returns true when it is won.
export function update(war, warrior, dt, him, keys) {
  const story = war.story;
  story.pt += dt;
  speak(story, keys, dt);
  return PHASES[story.phase](war, warrior, story, him, dt);
}
