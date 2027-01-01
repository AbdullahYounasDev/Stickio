// Watches the game from one frame to the next and sets off the effects. A run of sword
// strokes builds up step by step: white, gold, fire, lightning, then crimson and gold,
// and Spartan Fury at the end.
import { EXECUTE, FURY_NEEDS, SWORD, ULTIMATES, PLUNGE } from "../spartan/combos";
import { STORM } from "../spartan/weapons";
import { IMPALE } from "../spartan/impale";
import { CATCH } from "../spartan/catch";
import { sceneAt, ZEUS } from "../spartan/zeus";
import { gore } from "../goreSetting";
import { amount, arc, bolt, burst, flash, mote, pillar, ring, shout, cross } from "./particles";

const between = (a, b) => a + Math.random() * (b - a);

// One row for each stroke of the run. power: how big it all is.
const STEPS = [
  { color: "#cfe4ff", sparks: 8, power: 1 },
  { color: "#ffc94a", sparks: 14, power: 1.15, ring: true },
  { color: "#ff7a2a", sparks: 24, power: 1.35, ring: true, embers: 18 },
  { color: "#5ab8ff", sparks: 30, power: 1.55, ring: true, bolts: 3, flash: 0.18, title: "TEMPEST" },
  { color: "#ff3b3b", sparks: 40, power: 1.8, ring: true, bolts: 5, embers: 22, flash: 0.3, title: "UNSTOPPABLE" },
];
const red = () => (gore.blood ? "#ff3b2a" : "#ffc94a"); // the spray of a great stab
const stepOf = (count) => STEPS[Math.max(1, Math.min(FURY_NEEDS, count)) - 1];

// The blade's path for each kind of stroke, as angles (0 forwards, a quarter turn = down).
const SWEEPS = { cut: [-2.3, 0.9], thrust: [-0.25, 0.2], spin: [-3.3, 2.9], wheel: [-3.1, 3.1], dive: [-1.9, 1.4] };

// The hammer: a heavy sweep of fire, and dust where it strikes the ground.
const BLOWS = { maul: [-2.4, 0.9, 62], backswing: [1.1, -1.5, 66], quake: [-2.6, 1.3, 70], ram: [-0.6, 0.5, 92], meteor: [-2.2, 1.4, 60], punch: [-0.15, 0.15, 56] };

function heavy(fx, move, count, x, y, dir) {
  const step = stepOf(count);
  const [from, to, out] = BLOWS[move];
  if (move === "punch") return ring(fx, x + dir * out, y + 118, { radius: 18, color: "#fff6d8", width: 5, life: 0.16 });
  arc(fx, x + dir * 12, y + 108, { dir, radius: 92 * step.power, color: "#ff8a2a", from, to, width: 24 * step.power, life: 0.24 });
  burst(fx, x + dir * (out + 30), y + 60, { count: step.sparks + 8, color: "#ffc94a", speed: 340 * step.power, angle: dir > 0 ? 0 : Math.PI, fan: 2 });
  if (move === "quake" || move === "meteor") {
    ring(fx, x + dir * out, y + 6, { radius: 150, color: "#ff9a3a", flat: 0.22, width: 13, life: 0.45, delay: 0.08 });
    burst(fx, x + dir * out, y + 8, { count: 30, color: "#c9a271", speed: 330, size: 6, life: 0.6, angle: Math.PI / 2, fan: 2.4, streak: false });
  }
  if (step.title) shout(fx, step.title, step.color);
}

// The Axe of Zeus. Its strokes are lightning as much as steel, and each has its own shape.
const CHOPS = { hew: true, rive: true, sunder: true, reave: true, smite: true };
const SKY_LIGHT = "#7fd4ff", SKY_CORE = "#eaf8ff";

// lightning from point to point, along a line of them
function chain(fx, points, width, life) {
  for (let n = 1; n < points.length; n++) bolt(fx, points[n - 1], points[n], { color: SKY_LIGHT, width, life });
}
// round him, or part of the way: a level ring seen from a little above
const round = (x, y, rx, ry, from, to, count) => Array.from({ length: count + 1 }, (_, n) => {
  const at = from + ((to - from) * n) / count;
  return [x + Math.cos(at) * rx, y - Math.sin(at) * ry + between(-7, 7)];
});
// along the ground from x, that far
const ground = (x, y, far, count) => Array.from({ length: count + 1 }, (_, n) => [x + (far * n) / count, y + 5 + (n % 2 ? between(4, 22) : 0)]);

function chop(fx, move, count, x, y, dir) {
  const step = stepOf(count);
  const high = y + 100;
  if (move === "hew") {
    // a wide flat cut, level from behind him to before him
    chain(fx, round(x + dir * 8, high, dir * 124, 24, Math.PI, 0, fx.low ? 2 : 8), 3.4, 0.22);
    burst(fx, x + dir * 128, high, { count: step.sparks + 6, color: "#bfe3ff", speed: 380, angle: dir > 0 ? 0 : Math.PI, fan: 1.2 });
  } else if (move === "rive") {
    // a ring of lightning right round him
    chain(fx, round(x, high, 132, 38, 0, Math.PI * 2, fx.low ? 6 : 16), 3.2, 0.34);
    ring(fx, x, high, { radius: 140, color: SKY_CORE, flat: 0.3, width: 9, life: 0.3 });
  } else if (move === "sunder") {
    // the ground cracks, and the lightning runs on along it
    fx.cracks.push({ x: x + dir * 96, y, size: 1, t: 0, life: 1.1 });
    chain(fx, ground(x + dir * 80, y, dir * 200, fx.low ? 2 : 8), 3.4, 0.45);
    bolt(fx, [x + dir * 20, y + 230], [x + dir * 90, y + 8], { color: SKY_LIGHT, width: 4, life: 0.18 });
    ring(fx, x + dir * 96, y + 6, { radius: 150, color: "#9ad0ff", flat: 0.22, width: 11, life: 0.4 });
    burst(fx, x + dir * 100, y + 8, { count: 20, color: "#bfe3ff", speed: 380, angle: Math.PI / 2, fan: 2.4 });
  } else if (move === "smite") {
    // the dive begins: the axe drags lightning down behind it
    bolt(fx, [x - dir * 40, y + 190], [x + dir * 70, y + 70], { color: SKY_LIGHT, width: 4, life: 0.24 });
  }
  if (step.title) shout(fx, step.title, step.color);
}

// where the dive lands: lightning spreads to both sides
function spread(fx, x, y, dir) {
  const at = x + dir * 62;
  for (const side of [-1, 1]) chain(fx, ground(at, y, side * 180, fx.low ? 2 : 8), 3.6, 0.45);
  fx.cracks.push({ x: at, y, size: 0.9, t: 0, life: 1.1 });
  ring(fx, at, y + 6, { radius: 180, color: SKY_LIGHT, flat: 0.22, width: 12, life: 0.4 });
  burst(fx, at, y + 10, { count: 24, color: SKY_CORE, speed: 420, angle: Math.PI / 2, fan: 2.6 });
}

// The Aegis: a ring of pale gold where its face or edge strikes.
const BASHES = { rap: [68, 116], edge: [84, 118], whirl: [96, 108], shove: [78, 100], crash: [62, 24] };

function bash(fx, move, count, x, y, dir) {
  const step = stepOf(count);
  const [out, high] = BASHES[move];
  if (move === "edge") arc(fx, x + dir * 12, y + 112, { dir, radius: 88, color: "#ffe9a8", from: -2.2, to: 0.6, width: 14 * step.power, life: 0.2 });
  if (move === "whirl") [-1, 1].forEach((side) => arc(fx, x, y + 108, { dir: side, radius: 98, color: side > 0 ? "#ffe9a8" : "#ffc94a", from: -0.9, to: 0.9, width: 16 * step.power, life: 0.26 }));
  ring(fx, x + dir * out, y + high, { radius: (move === "rap" ? 26 : 46) * step.power, color: "#ffe9a8", width: 7, life: 0.22 });
  burst(fx, x + dir * out, y + high, { count: step.sparks, color: "#ffc94a", speed: 260 * step.power, angle: dir > 0 ? 0 : Math.PI, fan: 2 });
  if (move === "crash") ring(fx, x + dir * out, y + 6, { radius: 150, color: "#ffd35a", flat: 0.22, width: 12, life: 0.45 });
  if (step.title) shout(fx, step.title, step.color);
}

// A bolt out of the sky onto (x, y). shape: which of five it is, so no two beside each
// other are alike. In low quality, the plain stroke only.
const SKY = "#bfe3ff", CORE = "#eaf8ff";

function fromSky(fx, x, y, shape, big = 1, delay = 0) {
  const top = y + 620;
  const stroke = (from, to, width, color = SKY, late = 0) => bolt(fx, from, to, { color, width: width * big, life: 0.24, delay: delay + late });
  const lean = [-110, 90, -40, 140, 20][shape % 5];
  stroke([x + lean, top], [x, y], 5);
  if (!fx.low) {
    stroke([x + lean, top], [x, y], 2, CORE);
    if (shape % 5 === 0) stroke([x + lean * 0.5, y + 310], [x - 110, y + 90], 2.5); // one fork
    else if (shape % 5 === 1) [-80, 85].forEach((side) => stroke([x + lean * 0.35, y + 220], [x + side, y + 20], 2.5)); // split at the foot
    else if (shape % 5 === 2) stroke([x - lean * 2.4, top - 60], [x, y], 3.5); // two that meet
    else if (shape % 5 === 3) for (let n = 1; n <= 3; n++) stroke([x + (lean * n) / 4, y + (620 * n) / 4], [x + (lean * n) / 4 + (n % 2 ? 70 : -70), y + (620 * n) / 4 - 90], 1.8); // thorned
    else [0.03, 0.07].forEach((late, n) => stroke([x + (n ? 60 : -60), top], [x, y], 2, CORE, late)); // it stutters
  }
  ring(fx, x, y + 6, { radius: 80 * big, color: SKY, flat: 0.24, width: 8 * big, life: 0.32, delay });
  burst(fx, x, y + 40, { count: 22 * big, color: CORE, speed: 420 * big });
}

// The Axe of Zeus: what hangs about him, what falls on others, and its finisher.
function zeus(fx, after, before, dt) {
  const is = after.warrior, was = before.warrior;
  const { x } = after;
  const y = after.drawY;
  // small sparks jumping round him
  if (is.weapon === "zeus" && !is.dead && is.action?.name !== "zeus" && Math.random() < dt * (fx.low ? 3 : 9)) {
    const from = [x + between(-32, 32), y + between(30, 170)];
    bolt(fx, from, [from[0] + between(-30, 30), from[1] + between(-34, 34)], { color: SKY, width: 1.6, life: 0.09 });
  }
  // on every stroke that lands
  if ((after.war.sparked ?? 0) > (before.war.sparked ?? 0) && after.war.smack) {
    const { x: sx, y: sy } = after.war.smack;
    ring(fx, sx, sy, { radius: 52, color: CORE, width: 8, life: 0.2 });
    burst(fx, sx, sy, { count: 22, color: SKY, speed: 480 });
    for (let n = 0; n < (fx.low ? 1 : 3); n++) bolt(fx, [sx, sy], [sx + between(-70, 70), sy + between(-60, 70)], { color: SKY, width: 2.2, life: 0.12 });
  }
  // a spearman's shield struck aside, or clean out of his hand
  const { cracked } = after.war;
  if (cracked && cracked.id !== before.war.cracked?.id) {
    burst(fx, cracked.x, cracked.y, { count: cracked.gone ? 34 : 18, color: cracked.gone ? "#eaf8ff" : "#ffd35a", speed: 460 });
    ring(fx, cracked.x, cracked.y, { radius: cracked.gone ? 70 : 46, color: cracked.gone ? "#bfe3ff" : "#ffe9a8", width: 8, life: 0.22 });
    fx.freeze = Math.max(fx.freeze, 0.06);
  }
  const fallen = (after.war.zaps ?? []).filter((z) => !(before.war.zaps ?? []).some((o) => o.id === z.id));
  for (const z of fallen) {
    fromSky(fx, z.x, z.y, z.id, z.great ? 1.15 : 1);
    flash(fx, 0.3, "#dff0ff");
  }
  // taking it up: the sky goes dark, one bolt finds him, and does him no harm
  const { anointed } = after.war;
  if (anointed && anointed.id !== before.war.anointed?.id) {
    [fx.dark, fx.darkLasts] = [1.3, 1.3];
    fromSky(fx, x, y + 150, 2, 1.3, 0.15);
    flash(fx, 0.45, "#e8f4ff");
  }

  const act = is.action;
  if (act?.name !== "zeus") return;
  const last = was.action?.name === "zeus" ? was.action.t : -1;
  const at = (moment) => last < moment && act.t >= moment;
  const { mark, floor, stand, t } = act;
  if (at(0)) {
    flash(fx, 0.6, "#eaf8ff");
    burst(fx, x, y + 100, { count: 46, color: CORE, speed: 520 });
    ring(fx, x, y + 100, { radius: 130, color: SKY, width: 12, life: 0.35 });
  }
  if (at(ZEUS.look + 0.2)) fromSky(fx, mark - 260, floor, 1, 0.6);
  if (at(ZEUS.look + 0.6)) fromSky(fx, mark + 280, floor, 3, 0.6);
  const him = t >= ZEUS.sky ? sceneAt(act) : null;
  // lightning round him as he hangs
  if (him && t < ZEUS.hurl && Math.random() < dt * (fx.low ? 5 : 24)) {
    const from = [him.x + between(-60, 60), him.y + between(-40, 110)];
    bolt(fx, from, [from[0] + between(-60, 60), from[1] + between(-50, 70)], { color: SKY, width: 2.2, life: 0.12 });
  }
  // the corner opens
  if (at(ZEUS.sky)) {
    fromSky(fx, him.x, him.y - 20, 4, 0.9);
    ring(fx, him.x, him.y + 30, { radius: 120, color: CORE, width: 11, life: 0.35 });
    burst(fx, him.x, him.y + 30, { count: 34, color: SKY, speed: 430 });
  }
  // its trail of lightning as it spins down, and his as he follows. (A few bolts a second,
  // not one a frame: they are the dearest thing to draw.)
  const beat = (every) => Math.floor(t / every) !== Math.floor(last / every);
  if (t >= ZEUS.hurl && t < ZEUS.hit && him.axe && beat(fx.low ? 0.07 : 0.03)) {
    const before2 = sceneAt(act, Math.max(ZEUS.hurl, t - 0.05)).axe;
    if (before2) bolt(fx, [before2.x, before2.y], [him.axe.x, him.axe.y], { color: SKY, width: 5, life: 0.22 });
  }
  if (t >= ZEUS.leap && t < ZEUS.grab && beat(fx.low ? 0.07 : 0.03)) {
    const was2 = sceneAt(act, t - 0.05);
    for (const up of fx.low ? [20] : [-20, 20, 60]) bolt(fx, [was2.x, was2.y + up], [him.x, him.y + up], { color: SKY, width: up === 20 ? 5 : 2, life: 0.2 });
  }
  if (at(ZEUS.hit)) {
    ring(fx, mark, floor + 104, { radius: 110, color: CORE, width: 12, life: 0.3 });
    burst(fx, mark, floor + 104, { count: 40, color: SKY, speed: 520 });
    fx.freeze = Math.max(fx.freeze, 0.1);
  }
  if (at(ZEUS.grab)) ring(fx, mark - act.dir * 60, floor + 104, { radius: 60, color: SKY, width: 8, life: 0.2 });
  if (at(ZEUS.out - 0.04)) burst(fx, mark - act.dir * 20, floor + 110, { count: 34, color: red(), speed: 430, angle: act.dir > 0 ? Math.PI - 0.5 : 0.5, fan: 1.4, size: 6, life: 0.55 });
  if (at(ZEUS.lands)) ring(fx, stand, floor + 6, { radius: 130, color: SKY, flat: 0.22, width: 11 });
  // the lightning crawls down the haft while they stare
  if (t >= ZEUS.push && t < ZEUS.bolt && Math.random() < dt * (fx.low ? 4 : 26)) bolt(fx, [mark, floor + 108], [mark + between(-50, 50), floor + between(30, 190)], { color: SKY, width: 1.8, life: 0.1 });
  if (at(ZEUS.bolt)) {
    fromSky(fx, mark, floor + 90, 1, 1.7);
    flash(fx, 0.7, "#eaf8ff");
    fx.freeze = Math.max(fx.freeze, 0.18);
    pillar(fx, mark, floor, { height: 800, color: "#9ad0ff", delay: 0, life: 0.8 });
    ring(fx, mark, floor + 6, { radius: 320, color: SKY, flat: 0.22, width: 16, life: 0.7 });
  }
}

const LANCES = { jab: 190, drive: 196, pierce: 228, joust: 200, skewer: 170 };

// A spear throws no crescent: a needle of sparks along its line, and a point of light.
function lance(fx, move, count, x, y, dir) {
  const step = stepOf(count);
  const low = move === "skewer";
  const [tip, height] = [x + dir * LANCES[move], y + (low ? 40 : move === "drive" ? 128 : 108)];
  burst(fx, x + dir * 90, height, { count: step.sparks + 6, color: step.color, speed: 620 * step.power, gravity: 0, angle: dir > 0 ? (low ? -0.5 : 0) : Math.PI + (low ? 0.5 : 0), fan: 0.12 });
  ring(fx, tip, height, { radius: (move === "pierce" ? 44 : 26) * step.power, color: "#fff6d8", width: 6, life: 0.2 });
  if (move === "pierce") burst(fx, tip, height, { count: 18, color: "#ffc94a", speed: 420, angle: dir > 0 ? 0 : Math.PI, fan: 0.7 });
  if (step.flash) flash(fx, step.flash, step.color);
  if (step.title) shout(fx, step.title, step.color);
}

// The twin blades: thin arcs crossing one another, more of them the longer the stroke.
const STORMS = { slice: 2, cross: 2, flurry: 4, rush: 4, cyclone: 3 };
// hotter along the combo: white, gold, fire
const HEATS = { slice: ["#e9fbff", "#bfe8ff"], cross: ["#ffd23a", "#fff1b8"], flurry: ["#ff6a1f", "#ffc94a"], rush: ["#ff8a2a", "#ffd23a"], cyclone: ["#ff6a1f", "#ffd23a"] };

function storm(fx, move, count, x, y, dir) {
  const step = stepOf(count);
  const round = move === "cyclone";
  for (let n = 0; n < STORMS[move]; n++) {
    const up = n % 2 ? 1 : -1;
    const [from, to] = round ? [-3.1, 3.1] : up > 0 ? [-1.6, 0.7] : [1.2, -1.1];
    arc(fx, x + dir * (18 + n * 6), y + 108 + up * 14, { dir, radius: 66 + n * 7, color: HEATS[move][n % 2], from, to, width: (move === "slice" ? 9 : move === "cross" ? 12 : 14) * step.power, life: 0.14 + n * 0.035 });
  }
  if (step.flash) flash(fx, step.flash, step.color);
  if (step.title) shout(fx, step.title, step.color);
}

function stroke(fx, move, count, x, y, dir) {
  if (CHOPS[move]) return chop(fx, move, count, x, y, dir);
  if (BASHES[move]) return bash(fx, move, count, x, y, dir);
  if (move === "discus" || move === "ricochet") return;
  if (BLOWS[move]) return heavy(fx, move, count, x, y, dir);
  if (move === "fling" || move === "forge") return;
  if (STORMS[move]) return storm(fx, move, count, x, y, dir);
  if (LANCES[move]) return lance(fx, move, count, x, y, dir);
  const step = stepOf(count);
  const cy = y + 112;
  const radius = 84 * (0.8 + step.power * 0.25);
  const [from, to] = SWEEPS[move];
  arc(fx, x + dir * 10, cy, { dir, radius, color: step.color, from, to, width: 15 * step.power });
  if (count >= FURY_NEEDS) arc(fx, x + dir * 10, cy, { dir, radius: radius + 22, color: "#ffc94a", from: from + 0.3, to: to + 0.3, width: 9, life: 0.3 });
  const tipX = x + dir * (radius + 6);
  burst(fx, tipX, cy, { count: step.sparks, color: step.color, speed: 250 * step.power, angle: dir > 0 ? 0 : Math.PI, fan: 2.2 });
  if (step.ring) ring(fx, tipX, cy, { radius: 46 * step.power, color: step.color, width: 6 * step.power });
  if (step.embers) burst(fx, x + dir * 40, y + 20, { count: step.embers, color: "#ff8a2a", speed: 150, gravity: -260, life: 0.7, size: 3.5, angle: Math.PI / 2, fan: 2.4, streak: false });
  for (let i = 0; i < (step.bolts ?? 0); i++) {
    const end = [tipX + dir * between(-20, 90), cy + between(-90, 100)];
    bolt(fx, [x + dir * 50, cy], end, { color: step.color, delay: i * 0.025 });
  }
  if (step.flash) flash(fx, step.flash, step.color);
  if (step.title) shout(fx, step.title, step.color);
}

// room: keep the fire and lightning this far from x, so whoever stands there is still seen.
function slam(fx, x, y, glare = 0.75, room = 0) {
  flash(fx, glare, "#ffe9b0");
  fx.freeze = Math.max(fx.freeze, 0.09);
  [0, 0.08, 0.17].forEach((delay, n) => ring(fx, x, y, { radius: 190 + n * 70, color: n ? "#ff7a2a" : "#ffe08a", flat: 0.22, width: 16 - n * 3, life: 0.55, delay }));
  const bolts = fx.low ? 3 : 6;
  for (let i = 0; i < bolts; i++) {
    const tx = x + (i - (bolts - 1) / 2) * 90;
    if (Math.abs(tx - x) >= room) bolt(fx, [tx + between(-60, 60), y + 700], [tx, y], { color: "#9ad0ff", width: 4, life: 0.34, delay: i * 0.03 });
  }
  // a wave of fire runs out along the ground, both ways
  for (let n = 1; n <= (fx.low ? 4 : 7); n++) {
    for (const side of [-1, 1]) if (n * (fx.low ? 70 : 42) >= room) pillar(fx, x + side * n * (fx.low ? 70 : 42), y, { height: 190 - n * 16, color: n % 2 ? "#ff5a1f" : "#ff8a2a", delay: n * 0.05 });
  }
  burst(fx, x, y + 10, { count: room ? 24 : 90, color: "#ffc94a", speed: 620, size: 5, life: 0.8, gravity: 800, angle: Math.PI / 2, fan: Math.PI * 1.1 });
  if (!room) burst(fx, x, y + 30, { count: 40, color: "#ff5a1f", speed: 200, size: 6, life: 1.2, gravity: -90, streak: false });
}

// The finishing of a boss, beat by beat: the power gathers as he takes up the axe, the sky
// answers as he raises it, everything breaks as it falls, and lightning follows its flight.
function execution(fx, state, was, dt) {
  const act = state.warrior.action;
  if (act?.name !== "execute") return;
  const t = act.t;
  const last = was.warrior.action?.name === "execute" ? was.warrior.action.t : -1;
  const at = (moment) => last < moment && t >= moment;
  const { x, y } = state;
  const dir = act.dir;
  if (at(0)) {
    [fx.dark, fx.darkLasts] = [1.6, 1.6];
    ring(fx, x, y, { radius: 150, color: "#ffc94a", flat: 0.25, width: 10, life: 0.5 });
  }
  const dirt = (from, count, speed) => burst(fx, from, y + 6, { count, color: "#c9a271", speed, size: 6, life: 0.6, angle: Math.PI / 2, fan: 2.6, streak: false });
  if (at(EXECUTE.grab)) shout(fx, "SPARTAN WRATH", "#ffd35a");
  if (at(EXECUTE.pull - 0.1)) {
    // the axe tears out of the earth
    dirt(x + dir * 32, 30, 300);
    flash(fx, 0.25, "#ffd35a");
    ring(fx, x + dir * 32, y + 4, { radius: 90, color: "#ffc94a", flat: 0.25, width: 9 });
  }
  if (at(EXECUTE.jump)) {
    dirt(x, 34, 260);
    ring(fx, x, y + 4, { radius: 130, color: "#ffe08a", flat: 0.22, width: 12 });
  }
  if (t > EXECUTE.jump && t < EXECUTE.chop) {
    // embers trail him up, and the sky reaches for the blade
    if (Math.random() < dt * (fx.low ? 16 : 46)) mote(fx, { x: x + between(-26, 26), y: state.drawY + between(0, 60), vy: between(-120, -30), life: 0.45, size: between(2, 5), color: Math.random() < 0.5 ? "#ffc94a" : "#ff5a1f" });
    if (Math.random() < dt * (fx.low ? 8 : 22)) bolt(fx, [x + between(-140, 140), state.drawY + 620], [x - dir * 30, state.drawY + 270], { color: "#bfe3ff", width: 4, life: 0.14 });
  }
  if (at(EXECUTE.chop - 0.12)) {
    for (let n = 0; n < 3; n++) arc(fx, x + dir * 15, state.drawY + 135, { dir, radius: 130 + n * 24, color: ["#fff", "#ffc94a", "#ff3b2a"][n], from: -2.7, to: 0.9, width: 22 - n * 6, life: 0.3 + n * 0.07 });
  }
  if (at(EXECUTE.down)) dirt(x + dir * 60, 44, 380);
  if (at(EXECUTE.pose)) {
    // he stands over him
    shout(fx, "FOR SPARTA", "#ffd35a");
    pillar(fx, x, y, { height: 460, color: "#ffd35a", delay: 0, life: 0.7 });
    ring(fx, x, y + 6, { radius: 210, color: "#ffc94a", flat: 0.24, width: 12, life: 0.7 });
    burst(fx, x, y + 170, { count: 36, color: "#ffc94a", speed: 330, gravity: 200 });
  }
  if (at(EXECUTE.throw)) {
    flash(fx, 0.4, "#ffe9b0");
    arc(fx, x + dir * 10, y + 140, { dir, radius: 120, color: "#ffc94a", from: -2.4, to: 0.4, width: 20, life: 0.3 });
  }
  const reaper = state.war.reaper;
  if (reaper && Math.random() < dt * (fx.low ? 10 : 30)) bolt(fx, [reaper.x, reaper.y], [reaper.x + between(-90, 90), y], { color: "#9ad0ff", width: 3, life: 0.14 });
  if (at(EXECUTE.lands) && state.war.planted) smash(fx, state.war.planted.x, state.war.planted.y, 1.5);
}

// The three ultimates, each with its own light.
function ultimate(fx, move, { now, passed, x, y, dir, dt, state, was }) {
  const gather = (count, color) => {
    // power drawn in from all around him
    for (let i = 0; i < amount(fx, count); i++) {
      const a = between(0, Math.PI * 2), r = between(100, 190), life = between(0.25, 0.4);
      mote(fx, { x: x + Math.cos(a) * r, y: y + 100 + Math.sin(a) * r, vx: (-Math.cos(a) * r) / life, vy: (-Math.sin(a) * r) / life, life, size: between(2, 4), color: i % 3 ? color : "#ffe9b0" });
    }
  };
  if (passed(0)) {
    shout(fx, { comet: "COMET OF ARES", phalanx: "PHALANX OF SPARTA", judgement: "TITAN'S JUDGEMENT", wrath: "WRATH OF OLYMPUS", olympian: "WRATH OF ZEUS", forge: "FORGE STORM", ricochet: "AEGIS RICOCHET", thousand: "THOUSAND CUTS" }[move], "#ffd35a");
    // (Thousand Cuts darkens the world itself, behind him: scene/compose.js)
    if (move !== "judgement" && move !== "thousand") [fx.dark, fx.darkLasts] = [1.6, 1.6];
    ring(fx, x, y + 6, { radius: 170, color: "#ffc94a", flat: 0.24, width: 12, life: 0.6 });
  }
  if (now < SWORD[move].at) gather(move === "comet" ? 4 : 3, move === "judgement" || move === "wrath" ? "#9ad0ff" : "#ffc94a");

  if (move === "forge" || move === "ricochet") {
    if (passed(SWORD[move].at)) {
      flash(fx, 0.3, "#ffb04a");
      ring(fx, x, y + 120, { radius: 130, color: move === "forge" ? "#ff8a2a" : "#ffe9a8", width: 14, life: 0.35 });
    }
    return;
  }
  if (move === "olympian") {
    // the sky stays dark for as long as the bolts fall
    if (passed(0)) [fx.dark, fx.darkLasts] = [2.6, 2.6];
    return;
  }
  if (move === "comet") {
    if (passed(0.16)) {
      flash(fx, 0.4, "#ffe9b0");
      ring(fx, x, y + 100, { radius: 160, color: "#fff", width: 12, life: 0.3 });
    }
    if (now > 0.16 && now < 0.64) {
      burst(fx, x - dir * 40, y + 90, { count: 16, color: Math.random() < 0.5 ? "#ff5a1f" : "#ffc94a", speed: 320, size: 6, life: 0.55, angle: dir > 0 ? Math.PI : 0, fan: 1.4 });
      if (Math.random() < dt * (fx.low ? 10 : 30)) pillar(fx, x - dir * 60, y, { height: between(100, 220), color: "#ff6a1f", delay: 0, life: 0.45 });
      if (Math.random() < dt * (fx.low ? 6 : 20)) bolt(fx, [x, y + 110], [x - dir * between(60, 220), y + between(0, 220)], { color: "#ffd35a", width: 3, life: 0.12 });
    }
    if (passed(0.64)) slam(fx, x + dir * 90, y, 0.35);
  } else if (move === "phalanx") {
    if (passed(SWORD.phalanx.at)) {
      slam(fx, x, y, 0.3, 120);
      shout(fx, "FOR SPARTA", "#ffd35a");
    }
    const charge = state.war.charge;
    if (charge) {
      for (const side of [-1, 1]) {
        burst(fx, charge.x + side * charge.front, y + 14, { count: 5, color: "#ffc94a", speed: 240, size: 5, life: 0.4, angle: Math.PI / 2, fan: 2 });
        mote(fx, { x: charge.x + side * between(0, charge.front), y: y + between(10, 160), vy: between(60, 160), life: 0.5, size: between(2, 5), color: "#ffe08a" });
      }
    }
  } else if (move === "wrath") {
    const w = state.war.wrath;
    if (!w) return;
    if (now > 0.12 && now < 0.5) ring(fx, w.x, w.y + 4, { radius: 360 * (1 - now), color: "#9ad0ff", flat: 0.22, width: 4, life: 0.08 });
    if (now > 0.24 && now < 0.38) bolt(fx, [w.from.x + between(-90, 90), w.from.y + 460], [w.from.x, w.from.y], { color: "#bfe3ff", width: 3, life: 0.1 });
    // lightning rides the spear down
    if (now > 0.38 && now < 0.5) bolt(fx, [w.from.x + between(-40, 40), w.from.y + 500], [w.x, w.y], { color: "#bfe3ff", width: 5, life: 0.14 });
    if (passed(SWORD.wrath.at)) {
      slam(fx, w.x, w.y);
      flash(fx, 0.7, "#e8f4ff");
      fx.freeze = Math.max(fx.freeze, 0.18);
      pillar(fx, w.x, w.y, { height: 900, color: "#9ad0ff", delay: 0, life: 0.8 });
      [0.04, 0.14, 0.25].forEach((delay, n) => ring(fx, w.x, w.y + 70, { radius: 170 + n * 90, color: n % 2 ? "#ffe08a" : "#9ad0ff", width: 14 - n * 3, life: 0.55, delay }));
      // and it forks out along the ground to all of them
      for (let i = 0; i < (fx.low ? 4 : 10); i++) bolt(fx, [w.x, w.y + 20], [w.x + (i % 2 ? 1 : -1) * between(90, 360), w.y + between(0, 130)], { color: "#9ad0ff", width: 3, life: 0.3, delay: i * 0.02 });
      burst(fx, w.x, w.y + 40, { count: 110, color: "#cfe8ff", speed: 760, size: 6, life: 0.8, gravity: 600 });
    }
  } else if (move === "thousand") {
    // they fall: a great cross on every one he cut
    const { felled } = state.war;
    if (felled && felled.id !== was.war.felled?.id) for (const spot of felled.spots) {
      cross(fx, spot.x, spot.y, { size: 130, color: "#ff5a1f", life: 0.45 });
      cross(fx, spot.x, spot.y, { size: 80, color: "#ffd23a", life: 0.32 });
      burst(fx, spot.x, spot.y, { count: 18, color: "#fff1b8", speed: 460 });
    }
    const c = state.war.cuts;
    if (!c) return;
    // each flash: a line of light where he went, and two cuts where he arrives
    if (c.at < 0.66 && c.leg !== was.war.cuts?.leg) {
      bolt(fx, [c.x + c.from, c.y + 100], [c.x + c.to, c.y + 100], { color: "#ffd23a", width: 3, life: 0.2 });
      cross(fx, c.x + c.to, c.y + 100, { size: 115, color: c.leg % 2 ? "#ff5a1f" : "#ffd23a", life: 0.28 });
      burst(fx, c.x + c.to, c.y + 100, { count: 14, color: "#fff1b8", speed: 420 });
    }
    if (passed(SWORD.thousand.at)) {
      flash(fx, 0.5, "#fff1b8");
      fx.freeze = Math.max(fx.freeze, 0.16);
    }
  } else {
    const sky = state.war.sky;
    if (!sky) return;
    if (now > 0.12 && now < 0.52 && Math.random() < dt * (fx.low ? 8 : 26)) bolt(fx, [sky.x + between(-260, 260), sky.y + between(520, 760)], [sky.x + between(-30, 30), sky.y + between(330, 500)], { color: "#bfe3ff", width: 4, life: 0.15 });
    if (now > 0.12 && now < 0.5) ring(fx, sky.x, sky.y + 4, { radius: 120 * (1 - now), color: "#ffd35a", flat: 0.22, width: 3, life: 0.08 });
    if (passed(SWORD.judgement.at)) {
      slam(fx, sky.x, sky.y);
      flash(fx, 0.65, "#fff6d0");
      fx.freeze = Math.max(fx.freeze, 0.18);
      pillar(fx, sky.x, sky.y, { height: 900, color: "#ffd35a", delay: 0, life: 0.8 });
      [0.05, 0.16, 0.28].forEach((delay, n) => ring(fx, sky.x, sky.y + 90, { radius: 200 + n * 130, color: n % 2 ? "#9ad0ff" : "#ffe08a", width: 14 - n * 3, life: 0.6, delay }));
      burst(fx, sky.x, sky.y + 60, { count: 120, color: "#ffe08a", speed: 800, size: 6, life: 0.9, gravity: 600 });
    }
  }
}

// The javelin finisher, beat by beat.
function impaling(fx, state, was, dt) {
  const act = state.warrior.action;
  if (act?.name !== "impale") return;
  const t = act.t;
  const last = was.warrior.action?.name === "impale" ? was.warrior.action.t : -1;
  const at = (moment) => last < moment && t >= moment;
  const { x, y, drawY } = state;
  const dir = act.dir;
  if (at(0)) {
    shout(fx, "SPEAR OF SPARTA", "#ffd35a");
    [fx.dark, fx.darkLasts] = [1.5, 1.5];
    ring(fx, x, y + 6, { radius: 150, color: "#ffc94a", flat: 0.25, width: 10, life: 0.5 });
  }
  if (at(IMPALE.stab)) {
    flash(fx, 0.35, red());
    fx.freeze = Math.max(fx.freeze, 0.12);
    burst(fx, x + dir * 120, drawY + 132, { count: 40, color: red(), speed: 420, angle: dir > 0 ? 0 : Math.PI, fan: 2 });
    ring(fx, x + dir * 118, drawY + 132, { radius: 60, color: "#fff", width: 8, life: 0.22 });
  }
  if (at(IMPALE.jump)) {
    ring(fx, x, y + 4, { radius: 130, color: "#ffe08a", flat: 0.22, width: 12 });
    burst(fx, x, y + 6, { count: 30, color: "#c9a271", speed: 280, size: 6, life: 0.55, angle: Math.PI / 2, fan: 2.6, streak: false });
    pillar(fx, x + dir * 60, y, { height: 380, color: "#ffd35a", delay: 0, life: 0.45 });
  }
  if (t > IMPALE.jump && t < IMPALE.down && Math.random() < dt * (fx.low ? 14 : 40)) {
    mote(fx, { x: x + between(-24, 24), y: drawY + between(0, 70), vy: between(-140, -40), life: 0.4, size: between(2, 5), color: Math.random() < 0.5 ? "#ffc94a" : "#ff5a1f" });
  }
  if (at(IMPALE.pose)) {
    shout(fx, "FOR SPARTA", "#ffd35a");
    ring(fx, x, y + 6, { radius: 220, color: "#ffc94a", flat: 0.24, width: 12, life: 0.7 });
    for (let i = 0; i < (fx.low ? 3 : 7); i++) bolt(fx, [x + between(-220, 220), y + 700], [x + dir * 20, y + 300], { color: "#ffd35a", width: 3, life: 0.3, delay: i * 0.05 });
  }
}

// Something very heavy hitting the ground.
function smash(fx, x, y, power) {
  ring(fx, x, y, { radius: 170 * power, color: "#ff8a3a", flat: 0.22, width: 13 * power });
  burst(fx, x, y + 8, { count: 46 * power, color: "#ffb04a", speed: 440 * power, angle: Math.PI / 2, fan: 2.6 });
  burst(fx, x, y + 14, { count: 24 * power, color: "#c9a271", speed: 160, size: 8, life: 0.8, gravity: -40, streak: false });
  flash(fx, 0.2, "#ffb36a");
}

export function direct(fx, before, after, dt) {
  const was = before.warrior, is = after.warrior;
  const { x } = after;
  const y = after.drawY;
  const dir = after.facing < 0 ? -1 : 1;

  execution(fx, after, before, dt);
  zeus(fx, after, before, dt);
  // the thrown trophy trails fire, and breaks the ground where it lands
  const flung = after.war.flung;
  if (flung) {
    burst(fx, flung.x, flung.y, { count: 7, color: red(), speed: 140, size: 5, life: 0.35, gravity: 0 });
    mote(fx, { x: flung.x, y: flung.y, life: 0.18, size: 20, color: "#ffc94a" });
  }
  if (after.war.trophy && !before.war.trophy) smash(fx, after.war.trophy.x, after.war.trophy.y, 1.3);
  impaling(fx, after, before, dt);
  if (is.action?.name === "sword") {
    const { move, t } = is.action;
    const same = was.action?.name === "sword" && was.action.t <= t; // (held in the air, its time stands still)
    const now = t / SWORD[move].time;
    const then = same ? was.action.t / SWORD[move].time : -1;

    const passed = (moment) => then < moment && now >= moment;

    if (ULTIMATES.has(move)) ultimate(fx, move, { now, passed, x, y, dir, dt, state: after, was: before });
    else if (PLUNGE[move]) {
      // a jump attack breaks on the ground when he does; only the axe draws lightning on the way
      const landed = is.action.struck && !(same && was.action.struck);
      if (move === "smite" && passed(SWORD[move].at)) stroke(fx, move, is.fury, x, y, dir);
      else if (move !== "smite" && landed) stroke(fx, move, is.fury, x, y, dir);
      if (move === "smite" && landed) spread(fx, x, y, dir);
    } else if (passed(SWORD[move].at)) stroke(fx, move, is.fury, x, y, dir);

    // the slide leaves a line of lightning on the ground, there for a moment
    if (move === "reave") (fx.low ? [0.2, 0.4, 0.6, 0.8] : [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]).forEach((moment) => passed(moment) && chain(fx, ground(x - dir * (fx.low ? 100 : 60), y, dir * (fx.low ? 110 : 70), fx.low ? 1 : 2), 3, 0.7));
    if (move === "wheel") {
      // the blade draws rings around him as he turns over
      [0.3, 0.45, 0.6].forEach((moment, n) => passed(moment) && arc(fx, x, after.drawY + 100, { dir, radius: 105 + n * 14, color: ["#fff", "#ffc94a", "#ff7a2a"][n], from: -3.1, to: 3.1, width: 18 - n * 3, life: 0.3 }));
      if (passed(0.78)) ring(fx, x + dir * 40, y + 6, { radius: 130, color: "#ffc94a", flat: 0.22, width: 10 });
      if (now > 0.1 && now < 0.8) burst(fx, x, y + 90, { count: 3, color: "#ffc94a", speed: 140, size: 4, life: 0.35, gravity: -60 });
    }
    if (move === "dive" && !is.action.struck && now > 0.3) burst(fx, x, y + 120, { count: 5, color: "#ffc94a", speed: 80, size: 6, life: 0.3, gravity: -200, streak: false });
  }

  // the hammer in flight trails fire, and each thing it strikes bursts
  const hammer = is.thrown;
  const count = after.war.ricochet;
  if (count && count.id !== before.war.ricochet?.id && count.count >= 3) {
    shout(fx, `AEGIS RICOCHET ×${count.count}`, count.count > 4 ? "#ff7a2a" : "#ffd35a");
  }
  if (hammer && hammer.phase !== "drop") {
    burst(fx, hammer.x, hammer.y, { count: hammer.phase === "storm" ? 7 : 3, color: hammer.kind === "aegis" ? "#ffe9a8" : "#ff8a2a", speed: 110, size: 5, life: 0.3, gravity: 0 });
    mote(fx, { x: hammer.x, y: hammer.y, life: hammer.phase === "storm" ? 0.26 : 0.14, size: hammer.phase === "storm" ? 17 : 11, color: "#ffc94a" });
  }
  if (((after.war.rung ?? 0) > (before.war.rung ?? 0)) && after.war.smack) {
    ring(fx, after.war.smack.x, after.war.smack.y, { radius: 58, color: "#fff1b8", width: 9, life: 0.24 });
    burst(fx, after.war.smack.x, after.war.smack.y, { count: 18, color: "#ffc94a", speed: 440 });
  }
  if ((after.war.hammered ?? 0) > (before.war.hammered ?? 0) && after.war.smack) {
    const { x: sx, y: sy, great } = after.war.smack;
    fx.freeze = Math.max(fx.freeze, great ? 0.05 : 0.06);
    ring(fx, sx, sy, { radius: great ? 110 : 66, color: "#fff1c4", width: 11, life: 0.24 });
    burst(fx, sx, sy, { count: great ? 40 : 20, color: "#ffc94a", speed: great ? 600 : 420 });
    if (great) bolt(fx, [sx + between(-70, 70), sy + 420], [sx, sy], { color: "#ffb04a", width: 4, life: 0.16 });
  }
  // the hammer's weight drives him back, and his feet raise the dust
  if (is.weapon === "hammer" && is.caught > 0 && !is.thrown) {
    const length = is.great ? CATCH.great : CATCH.time;
    if (1 - is.caught / length < 0.4 && after.grounded) {
      const back = -(Math.sign(is.catchAim?.[0] ?? 0) || after.dir);
      for (const foot of [-16, 14]) burst(fx, x + foot, y + 5, { count: fx.low ? 1 : is.great ? 4 : 2, color: "#c9a271", speed: is.great ? 150 : 100, size: is.great ? 4 : 3, life: 0.35, angle: back > 0 ? Math.PI - 0.5 : 0.5, fan: 0.8, streak: false });
    }
  }
  // (the hammer's own flash is drawn in his hand: scene/compose.js)
  if (after.war.caught && after.war.caught.id !== before.war.caught?.id && after.war.caught.kind !== "hammer") {
    ring(fx, after.war.caught.x, after.war.caught.y, { radius: 62, color: "#ffe08a", width: 9, life: 0.22 });
    burst(fx, after.war.caught.x, after.war.caught.y, { count: 14, color: "#ffc94a", speed: 300 });
  }

  // a strong hit of the spear: the picture holds an instant
  const { heavy } = after.war;
  if (heavy && heavy.id !== before.war.heavy?.id) {
    if (heavy.cross) {
      cross(fx, heavy.x, heavy.y, { size: 190, color: "#ff5a1f", life: 0.34 });
      cross(fx, heavy.x, heavy.y, { size: 120, color: "#ffd23a", life: 0.24 });
    }
    fx.freeze = Math.max(fx.freeze, 0.09);
    ring(fx, heavy.x, heavy.y, { radius: 90, color: "#fff6d8", width: 11, life: 0.24 });
    ring(fx, heavy.x, after.drawY + 6, { radius: 140, color: "#ffb04a", flat: 0.22, width: 9, life: 0.4 });
    burst(fx, heavy.x, heavy.y, { count: 30, color: "#ffc94a", speed: 520, angle: heavy.dir > 0 ? 0 : Math.PI, fan: 1.6 });
    burst(fx, heavy.x, after.drawY + 8, { count: 18, color: "#c9a271", speed: 200, size: 6, life: 0.55, angle: Math.PI / 2, fan: 2.6, streak: false });
  }
  // the point goes in, and comes out behind them
  const stab = after.war.stabbed;
  if (stab && stab.id !== before.war.stabbed?.id) {
    burst(fx, stab.x + stab.dir * 16, stab.y, { count: 20, color: "#fff1c4", speed: 560, gravity: 100, angle: stab.dir > 0 ? 0 : Math.PI, fan: 0.45 });
    ring(fx, stab.x, stab.y, { radius: 30, color: "#fff", width: 9, life: 0.16 });
    fx.freeze = Math.max(fx.freeze, 0.05);
  }

  // Shield Break: the blow turned back in a burst of light
  const { turned } = after.war;
  if (turned && turned.id !== before.war.turned?.id) {
    flash(fx, 0.5, "#fff1b8");
    fx.freeze = Math.max(fx.freeze, 0.08);
    shout(fx, "SHIELD BREAK", "#ffd35a");
    [0, 0.06, 0.14].forEach((delay, n) => ring(fx, turned.x, turned.y, { radius: 80 + n * 60, color: n % 2 ? "#ffc94a" : "#ffffff", width: 14 - n * 3, life: 0.4, delay }));
    burst(fx, turned.x, turned.y, { count: 60, color: "#ffe08a", speed: 620, size: 5, angle: turned.dir > 0 ? 0 : Math.PI, fan: 2.4 });
  }

  // Skewer Run: each one more he goes through
  const { skewered } = after.war;
  if (skewered && skewered.id !== before.war.skewered?.id && skewered.count > 1) {
    shout(fx, `SKEWER RUN ×${skewered.count}`, skewered.count > 2 ? "#ff7a2a" : "#ffd35a");
    fx.freeze = Math.max(fx.freeze, 0.05);
    ring(fx, skewered.x, skewered.y, { radius: 100, color: "#fff6d8", width: 12, life: 0.28 });
    burst(fx, skewered.x, skewered.y, { count: 30, color: "#ffc94a", speed: 560 });
  }

  // Blade Storm: a breath of heat at each step, and at the last the blades burst into flame
  if (is.weapon === "twins" && is.storm > was.storm) {
    if (is.storm === STORM.steps) {
      shout(fx, "BLADE STORM", "#ff7a2a");
      flash(fx, 0.35, "#ffb36a");
      ring(fx, x, y + 100, { radius: 170, color: "#ff7a2a", width: 14, life: 0.4 });
      burst(fx, x, y + 100, { count: 60, color: "#ffb04a", speed: 460, size: 5, life: 0.6, gravity: -120 });
    } else burst(fx, x + dir * 40, y + 100, { count: 5 + is.storm * 3, color: "#ffc94a", speed: 200, gravity: -200, streak: false });
  }
  if (is.weapon === "twins" && is.storm === STORM.steps && !is.dead && Math.random() < dt * (fx.low ? 10 : 32)) {
    mote(fx, { x: x + between(-60, 60), y: y + between(40, 140), vy: between(60, 150), life: between(0.25, 0.5), size: between(3, 6), color: Math.random() < 0.5 ? "#ff5a1f" : "#ffc94a" });
  }

  // each cut of the twins leaves a cross of light
  const slit = after.war.sliced;
  if (slit && slit.id !== before.war.sliced?.id) {
    const lean = slit.id % 2 ? 0.75 : -0.75;
    for (const angle of [lean, lean + Math.PI]) burst(fx, slit.x, slit.y + between(-22, 22), { count: 7, color: "#e9fbff", speed: 520, gravity: 0, angle, fan: 0.07, life: 0.16 });
  }

  if (is.impact && is.impact.t === 0) {
    ring(fx, is.impact.x, is.impact.y, { radius: 120, color: "#ffe08a", flat: 0.24, width: 10 });
    fx.cracks.push({ x: is.impact.x, y: is.impact.y, size: 0.5, t: 0, life: 1.2 });
    burst(fx, is.impact.x, is.impact.y + 6, { count: 24, color: "#ffc94a", speed: 330, angle: Math.PI / 2, fan: 2.6 });
  }

  // the drill: rings of fire spun off him all the way down
  if (is.action?.move === "cyclone" && Math.random() < dt * (fx.low ? 14 : 34)) arc(fx, x, after.drawY + between(50, 130), { dir: Math.random() < 0.5 ? 1 : -1, radius: between(80, 140), color: Math.random() < 0.5 ? "#ff6a1f" : "#ffd23a", from: -3.1, to: 3.1, width: 9, life: 0.16 });

  // With Fury ready he burns with it.
  if (is.fury >= FURY_NEEDS && !is.dead) {
    if (Math.random() < dt * (fx.low ? 12 : 40)) mote(fx, { x: x + between(-34, 34), y: y + between(0, 130), vy: between(70, 170), life: between(0.35, 0.7), size: between(2.5, 5), color: Math.random() < 0.6 ? "#ffc94a" : "#ff4a2a" });
    if (Math.random() < dt * (fx.low ? 2 : 5)) bolt(fx, [x + between(-30, 30), y + between(20, 160)], [x + between(-45, 45), y + between(20, 170)], { color: "#ffc94a", width: 1.6, life: 0.1 });
  }

  // Dust from a runner's heels.
  if (after.grounded && is.run > 0.6 && Math.abs(after.vx) > 250 && Math.random() < dt * (fx.low ? 9 : 26)) {
    mote(fx, { x: x - dir * between(10, 30), y: y + between(2, 14), vx: -dir * between(40, 120), vy: between(10, 60), life: between(0.25, 0.45), size: between(4, 8), color: "#c9a271" });
  }

  // Javelins leave a streak of light.
  for (const j of is.flying) {
    if (!j.stuck) mote(fx, { x: j.x - j.vx * 0.02, y: j.y - j.vy * 0.02, life: 0.18, size: 6, color: "#ffd978" });
  }

  // The Warlord: announced when he comes, felt when he strikes the ground.
  for (const foe of after.war.foes) {
    if (foe.kind !== "champion") continue;
    const old = before.war.foes.find((f) => f.id === foe.id);
    if (!old) {
      [fx.dark, fx.darkLasts] = [1.2, 1.2];
    } else if (foe.state === "dead" && old.state !== "dead") {
      flash(fx, 0.55, "#ffe9b0");
      fx.freeze = Math.max(fx.freeze, 0.14);
      burst(fx, foe.x, foe.y + 150, { count: 80, color: "#ffc94a", speed: 520, size: 5, life: 0.9 });
      ring(fx, foe.x, foe.y + 4, { radius: 240, color: "#ffc94a", flat: 0.22, width: 14, life: 0.6 });
    } else if (old.state === "entrance" && foe.state !== "entrance") {
      smash(fx, foe.x, foe.y, 1.3);
    } else if (foe.state === "yield" && old.state !== "yield") {
      [fx.dark, fx.darkLasts] = [1, 1];
      burst(fx, foe.x, foe.y + 150, { count: 40, color: "#ffc94a", speed: 420 });
    } else if (old.state === "yield" && foe.state === "dead") {
      flash(fx, 0.75, "#ffe9b0");
      fx.freeze = Math.max(fx.freeze, 0.16);
      smash(fx, foe.x, foe.y, 1.2);
      burst(fx, foe.x, foe.y + 200, { count: 90, color: gore.blood ? "#ff4a3a" : "#ffd35a", speed: 520, life: 0.9 });
    } else if (foe.parries > old.parries) {
      const hx = foe.x + foe.dir * 45;
      burst(fx, hx, foe.y + 150, { count: 30, color: "#dbe8ff", speed: 430, angle: foe.dir > 0 ? 0 : Math.PI, fan: 2.6 });
      ring(fx, hx, foe.y + 150, { radius: 60, color: "#fff", width: 7, life: 0.22 });
      if (foe.state === "stunned" && old.state !== "stunned") {
        flash(fx, 0.35, "#ffe9b0");
        fx.freeze = Math.max(fx.freeze, 0.1);
      }
    } else if (foe.slams > old.slams) {
      smash(fx, foe.x + (foe.attack === "wave" ? foe.dir * 80 : 0), foe.y, 1);
    } else if (foe.state === "reap" && (foe.cuts ?? 0) > (old.cuts ?? 0)) {
      const second = foe.cuts > 1;
      arc(fx, foe.x, foe.y + 112, { dir: foe.dir, radius: 200, color: second ? "#ff3b2a" : "#ff8a2a", from: second ? -2.4 : -0.5, to: second ? 0.6 : 0.9, width: 18, life: 0.24 });
    } else if (foe.state === "roar" && foe.hit && !old.hit) {
      for (const radius of [150, 250, 340]) ring(fx, foe.x + foe.dir * 40, foe.y + 170, { radius, color: "#ffd9a0", width: 6, life: 0.45 });
    } else if (foe.state === "charge" && Math.floor(foe.cycle * 4) !== Math.floor(old.cycle * 4)) {
      burst(fx, foe.x - foe.dir * 30, foe.y + 8, { count: 6, color: "#d9b98a", speed: 140, life: 0.4 });
    } else if (foe.enraged && !old.enraged) {
      flash(fx, 0.3, "#ff3b2a");
      ring(fx, foe.x, foe.y + 130, { radius: 190, color: "#ff3b2a", width: 10, life: 0.5 });
    } else if (foe.state === "strike" && old.state === "windup" && foe.attack !== "wave") {
      for (let n = 0; n < 2; n++) arc(fx, foe.x, foe.y + 115, { dir: foe.dir, radius: 190 + n * 32, color: n ? "#ff8a2a" : "#ff3b2a", from: -2.4, to: 0.75, width: 20 - n * 8, life: 0.28 });
    } else if (foe.crush && foe.hit && !old.hit) {
      smash(fx, foe.x + foe.dir * 110, foe.y, 0.8);
    }
  }

  // a stone crushed under the Warlord flies apart
  for (const stone of after.war.broken) {
    if (before.war.broken.some((b) => b.id === stone.id)) continue;
    burst(fx, stone.x, stone.y + 14, { count: 18, color: "#cdbb9a", speed: 260, life: 0.6 });
  }
  for (const w of after.war.waves) {
    if (Math.random() < dt * (fx.low ? 14 : 40)) mote(fx, { x: w.x - w.dir * between(0, 50), y: w.y + between(4, 40), vy: between(40, 140), life: between(0.2, 0.45), size: between(3, 7), color: Math.random() < 0.5 ? "#ff7a2a" : "#c9a271" });
  }

  // An enraged man smoulders.
  for (const foe of after.war.foes) {
    if (foe.enraged && foe.state !== "dead" && Math.random() < dt * (fx.low ? 9 : 28)) mote(fx, { x: foe.x + between(-36, 36), y: foe.y + between(20, 190), vy: between(60, 150), life: between(0.3, 0.6), size: between(3, 6), color: Math.random() < 0.6 ? "#ff3b2a" : "#ff8a2a" });
  }

  // The thrown axe leaves a ring of fire behind it.
  const reaper = after.war.reaper;
  if (reaper) {
    burst(fx, reaper.x, reaper.y, { count: 7, color: "#ffc94a", speed: 150, size: 5, life: 0.35, gravity: 0 });
    mote(fx, { x: reaper.x, y: reaper.y, life: 0.2, size: 24, color: "#ff8a2a" });
  }

  // His blows landing.
  for (const foe of after.war.foes) {
    const old = before.war.foes.find((f) => f.id === foe.id);
    if (!old || foe.health >= old.health) continue;
    const thrown = foe.stuck.length > old.stuck.length || foe.headHits > old.headHits;
    // (many small cuts make small sparks, and never stop the picture)
    const light = is.weapon === "twins" && is.action?.name === "sword";
    const step = stepOf(thrown || light ? 2 : is.fury || FURY_NEEDS);
    const hy = foe.y + (foe.headHits > old.headHits ? 160 : 112) * (foe.kind === "champion" ? 1.38 : 1);
    // (a red spray would look like blood: with Blood off it is gold)
    const color = !gore.blood && step.color === "#ff3b3b" ? "#ffd35a" : step.color;
    burst(fx, foe.x, hy, { count: step.sparks, color, speed: 340 * step.power });
    ring(fx, foe.x, hy, { radius: 40 * step.power, color: "#fff", width: 7, life: 0.22 });
    mote(fx, { x: foe.x, y: hy, life: 0.12, size: 22 * step.power, color });
    if (step.power > 1.2 || foe.health <= 0) fx.freeze = Math.max(fx.freeze, 0.05);
  }

  // Life returning to him as an enemy falls.
  if (is.health > was.health && !was.dead) {
    for (let i = 0; i < amount(fx, 26); i++) mote(fx, { x: x + between(-34, 34), y: y + between(0, 110), vy: between(70, 190), life: between(0.45, 0.85), size: between(3, 6), color: "#7de04a" });
    ring(fx, x, y + 6, { radius: 62, color: "#8fe85a", flat: 0.25, width: 7 });
  }

  // His shield.
  if (is.blocked > was.blocked) {
    burst(fx, x + dir * 46, y + 108, { count: 22, color: "#ffd35a", speed: 380, angle: dir > 0 ? 0 : Math.PI, fan: 2.4 });
    ring(fx, x + dir * 46, y + 108, { radius: 52, color: "#ffe9b0", width: 6, life: 0.25 });
  }
  if (is.dropped.some((d) => d.broken) && !was.dropped.some((d) => d.broken)) {
    burst(fx, x + dir * 40, y + 105, { count: 45, color: "#e0a23a", speed: 420, size: 6, life: 0.7, gravity: 900 });
    flash(fx, 0.2, "#ffb36a");
  }

  // the first victory of all (last, so that its cry is the one that shows)
  const { finale } = after.war;
  if (finale && finale.id !== before.war.finale?.id) {
    flash(fx, 0.6, "#ffe9b0");
    fx.freeze = Math.max(fx.freeze, 0.18);
    [fx.dark, fx.darkLasts] = [1.4, 1.4];
    shout(fx, "FOR SPARTA", "#ffd35a");
    pillar(fx, finale.x, finale.y, { height: 520, color: "#ffd35a", delay: 0, life: 0.8 });
    [0, 0.1, 0.22].forEach((delay, n) => ring(fx, finale.x, finale.y + 100, { radius: 130 + n * 90, color: n % 2 ? "#ff7a2a" : "#ffe08a", width: 14 - n * 3, life: 0.6, delay }));
    burst(fx, finale.x, finale.y + 140, { count: 90, color: "#ffc94a", speed: 560, size: 5, life: 0.9 });
    for (let i = 0; i < (fx.low ? 3 : 6); i++) bolt(fx, [finale.x + between(-160, 160), finale.y + 650], [finale.x, finale.y + 130], { color: "#9ad0ff", width: 4, life: 0.3, delay: i * 0.05 });
  }
}
