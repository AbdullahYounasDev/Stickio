// The rules of battle: enemies arrive, close in and strike; his blows and javelins land;
// health and shield wear down. No drawing here (see Swordsman.js and BattleScene.js).
import { land, surface, terrain, PIT, ceiling } from "../level";
import { EXECUTE, SWORD, ULTIMATES } from "../spartan/combos";
import { HURL, IMPALE } from "../spartan/impale";
import { BOLTS, GUARD, STORM, WEAPONS, weaponOf } from "../spartan/weapons";
import { dropFinds, updateFinds } from "../spartan/finds";
import { tally } from "../coins/tally";
import { slideOf, ZEUS } from "../spartan/zeus";
import { blow, dent } from "./blows";
import { fleeing, kicks, loseNerve, RUSH, RUSH_FROM, tripsOnStone, tumble, tumbling } from "./antics";
import { parry, spearable, updateAxe, updateWarlord, updateWaves } from "./warlord";
import { behead, headComesOff, maybeSever } from "./dismember";
import { CHARGE_SPEED, LOCKED, spearMoves, updateSpears } from "./spear";
import { updateThrown } from "./thrown";
import { heatFromKill, heatFromTime, levelOf, stats } from "./difficulty";
import { fling, spurt, updateGore } from "./gore";
import { BOSS_AT, BOSS_EVERY, DAMAGE, ENEMIES, HEADSHOT, HEALTH, HEAVY, MEND, SPEAR_EVERY } from "./types";

export const BATTLE = { foes: [], wait: 1, kills: 0, next: 1, heat: 0, level: 1, deaths: 0, blood: [], stains: [], debris: [], nextBoss: BOSS_AT, waves: [], quake: 0, reaper: null, planted: null, dents: [], broken: [], axe: null, summon: 0, charge: null, sky: null, trophy: null, flung: null, spears: [], nextSpear: SPEAR_EVERY, gear: [], stabbed: null, sliced: null, first: false, holding: false, finale: null, heavy: null, wrath: null, cuts: null, felled: null, caught: null, lastBlow: null, pay: [], power: null, calledNow: false, owed: [], cracked: null, hammered: 0, rung: 0, sparked: 0, zaps: [], press: null, sight: 1000, warlords: 0, smack: null, ricochet: null, turned: null, skewered: null };
const NEAR_WRATH = 360; // how far the lightning reaches each way
const NEAR_CUTS = 430; // and how far he flashes to find them
// Run through by the third stroke: up on the point, then away into those behind.
const THROWN = { lift: 0.13, lasts: 0.5, speed: 720, up: 52, arc: 70, into: 62 };
// Carried on the point of a running man, then put into the ground.
const CARRIED = { ahead: 186, up: 60, until: 0.7 };
// where a survivor of a great stroke comes down, from the Spartan, and how long he lies there
const SHORT = { from: 120, lasts: 0.3, arc: 40, down: 1 };
// Skewer Run: all he runs into go down like pins. sent, hop: how they fly.
const PINS = { harm: 25, sent: 420, hop: 70 };
// how much of the view, each way, the player may be seeing (the camera shows him what lies ahead)
const IN_SIGHT = 0.6;
// the very first enemy a new player meets
const GENTLE = { health: 60, speed: 85, damage: 4, shieldDamage: 4, windup: 0.85, recover: 0.9, fromBehind: 0 };

// How much each weapon's own strokes take from the Warlord, to keep the three even against him.
const toBoss = (kind, how) => (ENEMIES[kind].tough && !ULTIMATES.has(how) ? Object.values(WEAPONS).find((w) => [...w.chain, w.running, w.air, ...(w.throws?.hits ?? [])].includes(how))?.boss ?? 1 : 1);

// The spear's strokes. reach: how far ahead the point finds them; through: how many it passes.
const SPEAR = {
  jab: { reach: 232, through: 2 }, drive: { reach: 236, through: 2 }, pierce: { reach: 262, through: 3 },
  joust: { reach: 225, through: Infinity }, skewer: { reach: 205, through: 2 },
};
const TOO_CLOSE = 96; // inside this the point is past them: the shaft does less, and drives them off
const CRAMPED = 0.7;
// The hammer's strokes. reach: how far ahead and behind the head finds them; push: how
// hard it drives them back (a push dies away as e^-9t).
const HAMMER = {
  maul: { reach: 165, behind: 20, push: 560 }, backswing: { reach: 170, behind: 50, push: 620 }, quake: { reach: 190, behind: 120, push: 700, down: true },
  ram: { reach: 165, behind: 20, push: 760, down: true }, meteor: { reach: 160, behind: 150, push: 500, down: true }, punch: { reach: 92, behind: 10, push: 260 },
  // the Aegis: its own punch, edge and bash
  rap: { reach: 100, wide: 158, behind: 10, push: 300, rings: true }, edge: { reach: 130, wide: 158, behind: 20, push: 420, rings: true }, whirl: { reach: 135, wide: 158, behind: 135, push: 560, rings: true },
  // the Axe of Zeus
  hew: { reach: 170, behind: 30, push: 420 }, rive: { reach: 172, behind: 140, push: 460 }, sunder: { reach: 190, behind: 100, push: 640, down: true },
  reave: { reach: 175, behind: 20, push: 700, down: true }, smite: { reach: 160, behind: 150, push: 500, down: true },
  shove: { reach: 140, behind: 20, push: 800, down: true, rings: true }, crash: { reach: 140, behind: 140, push: 500, down: true, rings: true },
};
const SPEAR_RANGE = 180; // where the shaft pushes an ordinary man back to
// The twin blades' strokes (their moments are in combos.js). reach: ahead of him.
const TWINS = {
  slice: { reach: 178, behind: 145 }, cross: { reach: 178, behind: 145 }, flurry: { reach: 184, behind: 145, finish: 228 }, // finish: the great cross
  rush: { reach: 158 }, cyclone: { reach: 150, behind: 150, height: 190 },
};
const BUILD_UP = { 4: 1.35, 5: 1.7 }; // by how many strokes he has strung together
const CORPSE_LASTS = 5; // a beaten enemy lies this long before he is gone
const HEAD_FROM = 157; // a javelin this far above an enemy's feet has found his head

// A level, empty spot at or beyond x, so nobody appears inside a log or over a trench.
function footing(x, dir) {
  for (let n = 0; n < 30; n++, x += dir * 40) {
    const y = terrain(x);
    if ([-40, 0, 40].every((d) => surface(x + d) === y && terrain(x + d) === y)) return x;
  }
  return x;
}

// Takes health from an enemy. how: the stroke or "javelin"; from: where the blow came from.
function wound(war, foe, amount, from, how, head = false, shove = 1) {
  if (foe.state === "dead" || foe.state === "yield") return; // a kneeling boss is left for the finishing blow
  const away = Math.sign(foe.x - from) || 1;
  if (foe.state === "stunned") amount = Math.round(amount * 1.3); // his guard is down
  // Mid-swing the Warlord shrugs most of it off; hit him as he recovers.
  if (ENEMIES[foe.kind].tough && !ULTIMATES.has(how) && !(how === "javelin" && spearable(foe)) && ["windup", "leap", "strike", "charge", "reap", "grab", "hold", "toss", "roar", "hop"].includes(foe.state)) amount = Math.round(amount * 0.35);
  // In practice no one falls: nearly beaten, they are made whole again.
  amount = Math.round(amount * toBoss(foe.kind, how));
  const { practice } = war;
  if (practice && foe.health - amount < foe.full * 0.1) Object.assign(foe, { health: foe.full + amount, enraged: false, power: foe.calm });
  // A boss is not simply killed: he is brought to his knees first.
  const { finishAt } = ENEMIES[foe.kind];
  if (finishAt && foe.health - amount <= foe.full * finishAt) {
    spurt(war, foe.x, foe.y + 150, away, 22, 1.1);
    Object.assign(foe, { yieldBy: how, health: foe.full * finishAt, state: "yield", t: 0, push: 0, guard: 0, picked: false, crush: false,
      // and whatever he was in the middle of is over
      combo: false, cuts: 0, chain: 0, spam: 0, thrown: false, rushing: false, doomed: false, settled: false, spot: null });
    return;
  }
  const overkill = (amount - foe.health) / foe.full;
  foe.health -= amount;
  const dies = foe.health <= 0;
  // A raised sword is not put off by a light stroke: block it, or hit him hard.
  const { size, tough } = ENEMIES[foe.kind];
  const committed = tough && ["charge", "reap", "grab", "hold", "toss", "hurl", "roar", "hop"].includes(foe.state); // nothing short of death stops those
  const steady = !dies && (committed || foe.state === "stunned" || (tough ? amount < 80 : foe.state === "windup" && amount < HEAVY));
  if (foe.state !== "tumble") foe.push = away * (steady ? 25 : 60 + amount * 3) * shove * (tough ? 0.3 : 1); // a man in the air flies on
  // one already on the ground stays there
  if (foe.state === "tumble") {
    if (dies) [foe.state, foe.t] = ["dead", 0];
  } else if (!steady) [foe.state, foe.t] = [dies ? "dead" : "hurt", 0];
  spurt(war, foe.x, foe.y + (head ? 160 : 112) * size, away, dies ? 26 : 10, dies ? 1.2 : 0.8);

  if (!practice && headComesOff({ how, head, headHits: foe.headHits, dies, overkill, tough })) behead(war, foe, away);
  if (practice) foe.stuck = foe.stuck.slice(-3);
  else maybeSever(war, foe, { how, amount, away, head });
  if (!dies) {
    // with no arms left there is nothing to do but reel until he drops
    if (foe.lost.left && foe.lost.right) [foe.state, foe.t] = ["maimed", 0];
    return;
  }
  die(war, foe, away, how);
}

function die(war, foe, away, how) {
  [foe.state, foe.t, foe.health] = ["dead", 0, Math.min(0, foe.health)];
  foe.rushing = false;
  dropShield(war, foe, away);
  if (!foe.lost.right && !foe.bare && !foe.unarmed && how !== "execute" && how !== "impale") fling(war, foe.kind === "spearman" ? "spear" : "sword", foe.x + foe.dir * 26, foe.y + 96 * ENEMIES[foe.kind].size, away * 90, 210, away, { boss: ENEMIES[foe.kind].size > 1 });
  // Struck from before he goes over backwards; headless or run through, down on his knees.
  foe.fall = foe.beheaded || how === "execute" || how === "impale" || how === "thrust" || how === "comet" || how === "thousand" || SPEAR[how] ? "forward" : "back";
}

// A spearman lets go of their shield as they go down.
function dropShield(war, foe, away) {
  if (ENEMIES[foe.kind].blocks && !foe.lost.left && !foe.unarmed && !foe.shieldless) fling(war, "wicker", foe.x + foe.dir * 30, foe.y + 80, away * 60, 160, away);
}

// The sword from the sky picks its mark: the nearest enemy, or the ground ahead.
function aimAt(war, x, dir) {
  const near = war.foes.filter((f) => f.state !== "dead" && Math.abs(f.x - x) < 600).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  return near ? { id: near.id, x: near.x } : { x: x + dir * 220 };
}

// His sword: who does this stroke reach, at this moment? Each enemy is hit once per stroke.
function swordBlows(war, warrior, x, y, dir) {
  const action = warrior.action;
  war.charge = war.sky = war.wrath = war.cuts = null;
  if (action?.name !== "sword") return;
  const { move, t, struck } = action;
  if (move === "olympian") return olympian(war, warrior, x, dir);
  if (["forge", "fling", "discus", "ricochet"].includes(move)) return; // a thrown weapon does its own work
  const at = t / SWORD[move].time;
  if (action.carry !== undefined) carry(war, warrior, x, y, dir, at);
  if (move === "thousand") return thousandCuts(war, warrior, x, y, dir, at);
  const hits = action.hits ?? [];
  let low = -20, high = 145; // how far behind and ahead the blade reaches
  let centre = x, facing = dir;

  if (move === "wheel") {
    if (at < 0.2 || at > 0.85) return;
    [low, high] = [-60, 180];
  } else if (move === "comet") {
    if (at < 0.16 || at > 0.8) return;
    [low, high] = at > 0.62 ? [-300, 300] : [-70, 150]; // and it ends in a blast
    if (at > 0.63 && !action.landed) {
      warrior.action = { ...action, landed: true };
      dent(war, x + dir * 40, y, 80);
      war.quake = 0.45;
    }
  } else if (move === "phalanx") {
    if (at < SWORD.phalanx.at) return;
    const front = Math.min(1, (at - SWORD.phalanx.at) / 0.6) * 760;
    war.charge = { x, y, front, at };
    [low, high] = [-front, front];
  } else if (move === "judgement") {
    // the mark is followed until the sword starts to fall
    let aim = action.aim ?? aimAt(war, x, dir);
    const target = at < 0.44 && war.foes.find((f) => f.id === aim.id && f.state !== "dead");
    if (target) aim = { ...aim, x: target.x };
    const landed = action.landed || at >= SWORD.judgement.at;
    warrior.action = { ...action, aim, landed };
    war.sky = { x: aim.x, y: surface(aim.x) > PIT ? surface(aim.x) : y, at };
    if (!landed || at > 0.68) return;
    if (!action.landed) {
      dent(war, aim.x, war.sky.y, 110);
      war.quake = 0.6;
    }
    [centre, facing, low, high] = [aim.x, 1, -170, 170];
  } else if (move === "wrath") {
    // the mark is followed until the spear leaves his hand
    let aim = action.aim ?? aimAt(war, x, dir);
    const target = at < 0.4 && war.foes.find((f) => f.id === aim.id && f.state !== "dead");
    if (target) aim = { ...aim, x: target.x };
    const landed = action.landed || at >= SWORD.wrath.at;
    warrior.action = { ...action, aim, landed };
    war.wrath = { x: aim.x, y: surface(aim.x) > PIT ? surface(aim.x) : y, at, from: { x: x + dir * 30, y: y + 300 }, dir };
    if (!landed || at > 0.6) return;
    if (!action.landed) {
      dent(war, aim.x, war.wrath.y, 120);
      war.quake = 0.6;
    }
    [centre, facing, low, high] = [aim.x, 1, -NEAR_WRATH, NEAR_WRATH];
  } else if (move === "dive") {
    if (!struck) return;
    [low, high] = [-60, 148];
  } else if (TWINS[move]) {
    const { cuts } = SWORD[move];
    if (at < cuts[0] || ((action.cut ?? 0) >= cuts.length && at > cuts.at(-1) + 0.2)) return;
    [low, high] = [-(TWINS[move].behind ?? 20), TWINS[move].reach];
  } else if (HAMMER[move]) {
    const { at: from } = SWORD[move];
    if (["meteor", "crash", "smite"].includes(move) ? !struck : ["ram", "shove", "reave"].includes(move) ? at < from || at > 0.8 : at < from || at > from + 0.24) return;
    [low, high] = [-HAMMER[move].behind, HAMMER[move].reach];
  } else if (move === "skewer") {
    if (!struck) return;
    [low, high] = [-30, SPEAR.skewer.reach];
  } else if (move === "joust") {
    if (at < SWORD.joust.at || at > 0.85) return;
    [low, high] = [-20, SPEAR.joust.reach];
  } else if (SPEAR[move]) {
    if (at < SWORD[move].at || at > SWORD[move].at + 0.3) return;
    [low, high] = [-10, SPEAR[move].reach];
  } else {
    if (at < SWORD[move].at || at > SWORD[move].at + 0.3) return;
    if (move === "spin") [low, high] = [-130, 148];
  }

  const ultimate = ULTIMATES.has(move);
  const inReach = (mark, far = high) => war.foes.filter((f) => {
    const ahead = (f.x - centre) * facing;
    // (wide: how far it finds an ordinary man, who stands off behind his own weapon)
    const reachOf = (HAMMER[move]?.wide && !ENEMIES[f.kind].tough) ? HAMMER[move].wide : far;
    return f.state !== "dead" && !mark(f) && ahead > low && ahead < reachOf && (ultimate || Math.abs(f.y - y) < (TWINS[move]?.height ?? 110));
  });
  // The twin blades land more than once in a stroke: every cut since the last frame, each by itself.
  if (TWINS[move]) {
    const due = SWORD[move].cuts.filter((moment) => at >= moment).length;
    for (let n = Math.min((action.cut ?? 0) + 1, due); n <= due; n++) {
      const key = (f) => `${f.id}:${n}`;
      const great = TWINS[move].finish !== undefined && n === SWORD[move].cuts.length;
      const reached = inReach((f) => (warrior.action.hits ?? []).includes(key(f)), great ? TWINS[move].finish : high);
      if (reached.length) slash(war, warrior, reached, x, dir, key, great);
    }
    warrior.action = { ...warrior.action, cut: due };
    return;
  }
  const reached = inReach((f) => hits.includes(f.id));
  if (!reached.length) return;
  if (SPEAR[move]) return stab(war, warrior, reached, x, y, dir);
  if (HAMMER[move]) return maul(war, warrior, reached, x, dir);
  const power = ultimate ? 1 : BUILD_UP[warrior.fury] ?? 1;
  // An ultimate finishes the kinds marked for it, however strong they have grown.
  reached.forEach((f) => !parry(war, warrior, f, move, centre) && wound(war, f, ultimate && ENEMIES[f.kind].furyKills ? Math.max(DAMAGE[move], f.health) : Math.round(DAMAGE[move] * power), move === "judgement" || move === "wrath" ? centre - dir : x, move));
  warrior.action = { ...warrior.action, hits: [...hits, ...reached.map((f) => f.id)] };
}

// The hammer lands: whoever it meets is driven back, and the ground feels it.
function maul(war, warrior, reached, x, dir) {
  const { move, hits = [] } = warrior.action;
  const { push, down, rings } = HAMMER[move];
  for (const f of reached) {
    const { tough } = ENEMIES[f.kind];
    if (parry(war, warrior, f, move, x)) continue;
    wound(war, f, Math.round(DAMAGE[move] * (BUILD_UP[warrior.fury] ?? 1)), x, move);
    if (move !== "punch") war.smack = { x: f.x, y: f.y + 110 };
    if (tough) continue;
    const away = Math.sign(f.x - x) || dir;
    if (down && f.state !== "dead") tumble(f, "back", away * 300, 34);
    else if (!f.flight) f.push = away * push;
  }
  if (weaponOf(warrior).sky) answer(war, warrior, reached, x);
  if (rings) war.rung = (war.rung ?? 0) + 1;
  else if (weaponOf(warrior).sky) war.sparked = (war.sparked ?? 0) + 1;
  else if (move !== "punch") war.hammered = (war.hammered ?? 0) + 1;
  if (move !== "punch") war.quake = Math.max(war.quake, move === "quake" || move === "meteor" ? 0.3 : rings ? 0.08 : 0.15);
  warrior.action = { ...warrior.action, hits: [...hits, ...reached.map((f) => f.id)] };
}

const onScreen = (war, f, x) => Math.abs(f.x - x) < war.sight * 0.62;

// A bolt from the sky on one of them. It finishes an ordinary swordsman; a stronger man is
// badly hurt, and so is the Warlord.
function strikeFromSky(war, f, x, how) {
  const { tough } = ENEMIES[f.kind];
  const weak = f.kind === "swordsman";
  war.zaps = [...(war.zaps ?? []).slice(-11), { id: war.next++, x: f.x, y: f.y, great: how === "olympian" }];
  wound(war, f, !tough && (weak || how === "olympian") ? Math.max(f.health, DAMAGE[how]) : DAMAGE[how], x, how);
  war.quake = Math.max(war.quake, 0.2);
}

// About every fourth stroke that lands, Zeus answers on someone else.
function answer(war, warrior, reached, x) {
  if (warrior.action.hits?.length) return; // once a stroke
  warrior.answered = (warrior.answered ?? 0) + 1;
  if (warrior.answered < BOLTS.every) return;
  const others = war.foes.filter((f) => f.state !== "dead" && f.state !== "yield" && !reached.includes(f) && onScreen(war, f, x));
  if (!others.length) return; // held for the next
  warrior.answered = 0;
  strikeFromSky(war, others[Math.floor(Math.random() * others.length)], x, "zap");
}

// Wrath of Zeus: a bolt for each of them, one after another.
function olympian(war, warrior, x, dir) {
  const { action } = warrior;
  const from = SWORD.olympian.time * SWORD.olympian.at;
  if (action.t < from) return void (warrior.calling = true);
  const route = action.route ?? war.foes.filter((f) => f.state !== "dead" && f.state !== "yield" && onScreen(war, f, x)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).map((f) => f.id);
  let next = action.next ?? 0;
  // (a slow frame may be due more than one: each still gets its own)
  for (; next < route.length && action.t >= from + next * BOLTS.gap; next++) {
    const f = war.foes.find((foe) => foe.id === route[next] && foe.state !== "dead" && foe.state !== "yield");
    if (!f) continue;
    strikeFromSky(war, f, x, "olympian");
    if (!ENEMIES[f.kind].tough) hurlBack(f, x, Math.sign(f.x - x) || dir);
  }
  warrior.calling = next < route.length;
  warrior.action = { ...action, route, next };
}

// A blow from the weapon in flight.
function flown(war, warrior, f, how, from, x) {
  const rings = how === "discus" || how === "ricochet";
  if (rings) war.rung = (war.rung ?? 0) + 1;
  else war.hammered = (war.hammered ?? 0) + 1;
  war.smack = { x: f.x, y: f.y + 110, great: how === "forge" };
  const { tough } = ENEMIES[f.kind];
  const away = Math.sign(f.x - from) || 1;
  if (how === "forge" || how === "ricochet") {
    // every ordinary man in its path is finished; the Warlord is only hurt
    wound(war, f, tough ? DAMAGE.forge : Math.max(f.health, DAMAGE.forge), from, how);
    thud(war, f.x, f.y + 110, away);
    if (!tough) hurlBack(f, x, away);
    war.quake = Math.max(war.quake, 0.2);
    return;
  }
  wound(war, f, DAMAGE[how], from, how);
  thud(war, f.x, f.y + 110, away);
  war.quake = Math.max(war.quake, 0.1);
  if (tough) return;
  if (f.state === "dead") hurlBack(f, x, away);
  else if (how === "discus") f.push = away * 420;
  else tumble(f, "back", away * 260, 40);
}

// Thousand Cuts. He goes through each of them in turn and back to where he stood; they are
// held as they are until he is still, and then all of them fall together.
function thousandCuts(war, warrior, x, y, dir, at) {
  let { action } = warrior;
  if (at < 0.12) return;
  if (!action.route) {
    const found = war.foes.filter((f) => f.state !== "dead" && Math.abs(f.x - x) < NEAR_CUTS).sort((a, b) => (a.x - b.x) * dir);
    for (const f of found) if (!["entrance", "leap", "yield"].includes(f.state) && !f.flight) f.stilled = true;
    // out past each of them, and home again
    const route = [0, ...(found.length ? found.map((f, i) => f.x - x + dir * (i % 2 ? -90 : 110)) : [dir * 230, -dir * 120]), 0];
    warrior.action = action = { ...action, route, marked: found.map((f) => f.id) };
  }
  const { route } = action;
  const u = Math.min(1, (at - 0.12) / 0.52) * (route.length - 1);
  const leg = Math.min(route.length - 2, Math.floor(u));
  const part = Math.min(1, (u - leg) * 1.7); // there in a flash, a blink before the next
  war.cuts = { x, y, at, leg, from: route[leg], to: route[leg + 1], offset: route[leg] + (route[leg + 1] - route[leg]) * part };
  if (at < SWORD.thousand.at || action.landed) return;
  warrior.action = { ...action, landed: true };
  const spots = [];
  for (const f of war.foes) {
    if (!action.marked.includes(f.id) || f.state === "dead") continue;
    f.stilled = false;
    wound(war, f, ENEMIES[f.kind].furyKills ? Math.max(DAMAGE.thousand, f.health) : DAMAGE.thousand, x, "thousand");
    spots.push({ x: f.x, y: f.y + 112 * ENEMIES[f.kind].size });
  }
  war.felled = { id: war.next++, spots };
  war.quake = 0.35;
}

// One cut of the twin blades: light, and it hardly moves them, so the next one finds them too.
function slash(war, warrior, reached, x, dir, mark, great) {
  const { move, hits = [] } = warrior.action;
  let landed = false;
  for (const f of reached) {
    if (parry(war, warrior, f, move, x)) continue;
    landed = true;
    wound(war, f, Math.round(DAMAGE[great ? "xslash" : move] * (BUILD_UP[warrior.fury] ?? 1)), x, move, false, 0.4);
    // the great cross sends him flying
    if (great && !ENEMIES[f.kind].tough) hurlBack(f, x, dir, THROWN.lift);
    if (great) {
      thud(war, f.x, f.y + 112 * ENEMIES[f.kind].size, dir);
      war.heavy.cross = true;
    }
    war.sliced = { id: war.next++, x: f.x, y: f.y + 112 * ENEMIES[f.kind].size, dir };
  }
  warrior.action = { ...warrior.action, hits: [...hits, ...reached.map(mark)] };
  if (!landed) return;
  // Blade Storm: one step for each stroke that finds someone
  if (!warrior.action.stormed) warrior.storm = Math.min(STORM.steps, warrior.storm + 1);
  warrior.action.stormed = true;
  warrior.stormFor = STORM.lasts;
}

// Something very heavy has landed: the picture holds, the ground shakes (effects and sound).
const thud = (war, x, y, dir) => {
  war.heavy = { id: war.next++, x, y, dir };
  war.quake = Math.max(war.quake, 0.22);
};

// Is there room for a man at x with his feet at y: no ledge or block in him, no beam through him?
// (a slope under him is not a ledge)
const clear = (x, y) => [-30, 0, 30].every((d) => surface(x + d) <= y + 12 && ceiling(x + d) >= y + 180);
// The ground under a man at x: not a pit.
const floorOf = (x, other) => (surface(x) > PIT ? surface(x) : other);

// How high the ground climbs from x to `to`, as far as it is a slope and not a ledge.
function uphill(x, to, y) {
  const way = Math.sign(to - x);
  let last = surface(x), top = y;
  for (let at = x; (to - at) * way > 0; at += way * 10) {
    const next = surface(at + way * 10);
    if (next - last > 14) break;
    [last, top] = [next, Math.max(top, next)];
  }
  return top;
}

// The one he carries goes where the point goes, and at the end of the run is slammed down.
function carry(war, warrior, x, y, dir, at) {
  const foe = war.foes.find((f) => f.id === warrior.action.carry && f.carried);
  if (!foe) return;
  const on = x + dir * CARRIED.ahead;
  const high = uphill(x, on, y) + CARRIED.up;
  // still running, and the way ahead of him open
  if (at < CARRIED.until && clear(on, high) && clear(on + dir * 40, high)) {
    Object.assign(foe, { x: on, y: high, state: "tumble", t: 0.18, hop: 0, push: 0, fall: "back", dir: -dir });
    return;
  }
  // the run is over, or something solid is in the way: down against it, as far on as there is room
  let stop = on;
  while ((stop - x) * dir > 0 && !clear(stop, high)) stop -= dir * 10;
  const floor = floorOf(stop, y);
  Object.assign(foe, { carried: false, x: stop, y: floor, hop: 0 });
  wound(war, foe, Math.round(DAMAGE.slam * (BUILD_UP[warrior.fury] ?? 1)), x, "joust", false, 0);
  if (foe.state !== "dead") Object.assign(foe, { state: "tumble", t: 0.45, hop: 0, push: 0, fall: "back", downFor: undefined });
  dent(war, foe.x, floor, 55);
  thud(war, foe.x, floor + 30, dir);
}

// One frame in the air for a man thrown from the point. Those he flies into go down with him.
function flying(war, foe, dt) {
  const flight = { ...foe.flight, t: foe.flight.t + dt };
  const { dir } = flight;
  // (a survivor: a short hop to where he comes down, and he knocks into nobody)
  if (flight.short) {
    const u = Math.min(1, flight.t / SHORT.lasts);
    const x = flight.from + (flight.to - flight.from) * u;
    if (surface(x) <= floorOf(foe.x, foe.y) + 36) foe.x = x;
    foe.y = floorOf(foe.x, foe.y) + Math.sin(Math.PI * u) * SHORT.arc;
    foe.t = foe.state === "dead" ? foe.t + dt : flight.t;
    foe.flight = u < 1 ? flight : null;
    return;
  }
  const up = Math.min(1, flight.t / THROWN.lift);
  const u = Math.max(0, Math.min(1, (flight.t - THROWN.lift) / THROWN.lasts));
  const speed = up < 1 ? 110 : THROWN.speed;
  const floor = surface(foe.x) > PIT ? surface(foe.x) : foe.y;
  if (surface(foe.x + dir * speed * dt) < floor + 60) foe.x += dir * speed * dt; // a wall stops him
  foe.y = floor + THROWN.up * up * (1 - u) + Math.sin(Math.PI * u) * THROWN.arc;
  foe.t = foe.state === "dead" ? foe.t + dt : Math.min(flight.t, 0.66);
  for (const other of war.foes) {
    if (other === foe || up < 1 || other.state === "dead" || other.state === "tumble" || other.carried || ENEMIES[other.kind].tough || Math.abs(other.x - foe.x) > THROWN.into) continue;
    other.dir = -dir;
    wound(war, other, 22, foe.x - dir * 40, "kick");
    if (other.state !== "dead") tumble(other, "back", dir * 260, 38);
    war.booted = (war.booted ?? 0) + 1;
  }
  foe.flight = u < 1 ? flight : null;
  if (u >= 1) war.quake = Math.max(war.quake, 0.12);
}

// A great stroke takes a man off his feet. Dead, he flies far; alive, he comes down close by
// and is soon up, so that he can be struck again.
function hurlBack(foe, x, dir, t = 0) {
  Object.assign(foe, { push: 0, fall: "back", flight: foe.state === "dead" ? { t, dir } : { t: 0, dir, short: true, from: foe.x, to: x + dir * SHORT.from } });
  if (foe.state !== "dead") Object.assign(foe, { state: "tumble", t: 0, hop: 0, hit: false, downFor: SHORT.down });
}

// One more met on the run, counting the man on the point.
function skewered(war, warrior, foe) {
  const count = (warrior.action.met ?? 0) + 1;
  warrior.action = { ...warrior.action, met: count };
  war.skewered = { id: war.next++, count, x: foe.x, y: foe.y + 100 };
}

// The spear's point goes into the nearest first, and only so many of them.
function stab(war, warrior, reached, x, y, dir) {
  const { move, hits = [] } = warrior.action;
  const spent = hits.length;
  const struck = reached.sort((a, b) => (a.x - b.x) * dir).slice(0, Math.max(0, SPEAR[move].through - spent));
  if (!struck.length) return;
  for (const f of struck) {
    const { tough } = ENEMIES[f.kind];
    // (no wicker shield stops a man at a run)
    if ((tough || move !== "joust") && parry(war, warrior, f, move, x)) continue;
    if (move === "joust" && !tough) skewered(war, warrior, f);
    if (move === "joust" && !tough && warrior.action.carry !== undefined) {
      f.dir = -dir;
      wound(war, f, PINS.harm, x, move, false, 1.2);
      if (f.state !== "dead") tumble(f, "back", dir * PINS.sent, PINS.hop);
      continue;
    }
    const near = (f.x - x) * dir < TOO_CLOSE && move !== "skewer";
    const power = (BUILD_UP[warrior.fury] ?? 1) * (near ? CRAMPED : 1);
    let amount = Math.round(DAMAGE[move] * power);
    // the first one met at a run is taken up on the point, to be slammed down later
    const taken = move === "joust" && !tough && warrior.action.carry === undefined;
    if (taken) amount = Math.min(amount, Math.max(0, f.health - 1));
    wound(war, f, amount, x, move, false, near ? 0.3 : 0.8);
    if (taken) {
      f.carried = true;
      warrior.action = { ...warrior.action, carry: f.id };
      thud(war, f.x, f.y + 110, dir);
      // at once up on the point, or against whatever stands in the way
      carry(war, warrior, x, y, dir, warrior.action.t / SWORD[move].time);
      continue;
    }
    // the third stroke runs him through: dead, he is thrown into those behind
    if (move === "pierce" && !tough) hurlBack(f, x, dir);
    if (move === "pierce" || move === "skewer") thud(war, f.x, f.y + 112 * ENEMIES[f.kind].size, dir);
    // one who has got inside the point is driven back out to it (the Warlord is not moved so)
    if (near && !tough && f.state !== "tumble" && !f.flight) f.push = dir * (SPEAR_RANGE - (f.x - x) * dir) * 9; // (a push dies away as e^-9t)
    if (!near) war.stabbed = { id: war.next++, x: f.x, y: f.y + 112 * ENEMIES[f.kind].size, dir };
  }
  warrior.action = { ...warrior.action, hits: [...hits, ...struck.map((f) => f.id)] };
}

// Javelins in flight strike the first enemy in their path, and stay in him.
function javelinBlows(war, warrior) {
  warrior.flying = warrior.flying.filter((j) => {
    if (j.stuck) return true;
    const tip = j.x + Math.sign(j.vx) * 40;
    const foe = war.foes.find((f) => f.state !== "dead" && f.state !== "yield" && Math.abs(f.x - tip) < 34 * ENEMIES[f.kind].size && j.y > f.y && j.y < f.y + 190 * ENEMIES[f.kind].size);
    if (!foe) return true;
    if (parry(war, warrior, foe, "javelin", j.x - j.vx)) {
      // knocked out of the air, to fall where you can gather it again
      Object.assign(j, { vx: -j.vx * 0.22, vy: 330 });
      return true;
    }
    const { size, tough } = ENEMIES[foe.kind];
    const head = j.y - foe.y > HEAD_FROM * size; // on a giant, only a throw from a jump
    // tilt: how steeply it was falling as it went in
    const tilt = Math.max(-35, Math.min(35, (Math.atan2(j.vy, Math.abs(j.vx)) * 180) / Math.PI));
    foe.stuck = [...foe.stuck, { at: head ? "head" : "body", depth: Math.max(8, Math.min(52, (j.y - foe.y - 84 * size) / (0.75 * size))), tilt }];
    let amount = Math.round(DAMAGE.javelin * (head ? HEADSHOT : 1));
    if (head) {
      foe.snap = 0.6;
      foe.headHits += 1;
      if (foe.headHits >= 2 && !tough && !war.practice) amount = Math.max(amount, foe.health); // no one takes two in the head
    }
    wound(war, foe, amount, j.x - j.vx, "javelin", head);
    return false;
  });
}

// The javelin's own finisher, for a boss whose last wound was a javelin (spartan/impale.js).
function impaler(war, warrior, { x, y }) {
  const action = warrior.action;
  const ready = (f) => f.state === "yield" && f.yieldBy === "javelin" && f.t > 0.7 && (f.settled || f.t > 3.5) && Math.abs(f.x - x) < IMPALE.reach && Math.abs(f.y - y) < 80;
  if (weaponOf(warrior).sky) return void (warrior.canImpale = false);
  warrior.canImpale = war.foes.some(ready); // so that he may press it with an empty case
  if (action?.name === "javelin" && action.t < 0.1) {
    const boss = war.foes.find(ready);
    if (boss) {
      boss.doomed = true;
      const fromBody = boss.stuck.some((s) => s.at === "body");
      warrior.action = { name: "impale", t: 0, foe: boss.id, dir: -boss.dir, at: boss.x, fromBody };
    }
    return;
  }
  if (action?.name !== "impale") return;
  const { t, dir } = action;
  let next = action;
  const boss = war.foes.find((f) => f.id === action.foe);
  const done = (step) => (next = { ...next, [step]: true });
  if (boss?.state === "yield") {
    if (t >= IMPALE.grab && !action.took) {
      done("took");
      const spear = boss.stuck.findIndex((s) => s.at === "body");
      if (spear >= 0) {
        boss.stuck = boss.stuck.filter((_, n) => n !== spear);
        spurt(war, boss.x - dir * 10, boss.y + 120, -dir, 18, 1);
      } else warrior.javelins = Math.max(0, warrior.javelins - 1);
    }
    if (t >= IMPALE.stab && !action.stabbed) {
      done("stabbed");
      spurt(war, boss.x - dir * 24, boss.y + 132, -dir, 30, 1.3);
    }
    if (t >= IMPALE.pierce) {
      // the point takes the head away with it
      [boss.beheaded, boss.executed] = [true, true];
      boss.stuck = boss.stuck.filter((s) => s.at !== "head");
      spurt(war, boss.x - dir * 20, boss.y + 135, -dir, 46, 1.6);
      die(war, boss, dir, "impale");
      warrior.trophy = true; // and keeps it
      war.quake = 0.45;
    }
  }
  warrior.action = next;
}

// The trophy thrown: it cuts down all in its path, and where it lands, head and all, the
// blast takes whoever is left.
function hurling(war, warrior, dt, { x, y, dir }) {
  const crowd = war.foes.filter((f) => f.state !== "dead" && !ENEMIES[f.kind].tough && Math.abs(f.x - x) < HURL.near).length;
  warrior.hurlNow = Boolean(warrior.trophy) && !warrior.action && crowd >= HURL.crowd;
  const action = warrior.action;
  if (action?.name === "hurl" && action.t >= HURL.release && !action.thrown) {
    warrior.action = { ...action, thrown: true };
    warrior.trophy = false;
    war.flung = { from: x + dir * 40, height: y + 150, to: x + dir * HURL.flight, dir, t: 0, x: x + dir * 40, y: y + 150, angle: 70 * dir };
  }
  if (!war.flung) return;
  const flung = { ...war.flung, t: war.flung.t + dt };
  const u = Math.min(1, flung.t / HURL.lasts);
  const floor = surface(flung.to) > PIT ? surface(flung.to) : y;
  flung.x = flung.from + (flung.to - flung.from) * u;
  flung.y = flung.height + (floor + 60 - flung.height) * u + Math.sin(Math.PI * u) * 110;
  flung.angle = flung.dir * (68 + 62 * u);
  const landed = u >= 1;
  for (const f of war.foes) {
    const passed = (f.x - flung.from) * flung.dir > -60 && (f.x - flung.x) * flung.dir < 40;
    if (f.state !== "dead" && !ENEMIES[f.kind].tough && (passed || (landed && Math.abs(f.x - flung.from) < 900))) wound(war, f, f.health, flung.from, "reap");
  }
  if (landed) {
    war.trophy = { x: flung.to, y: floor, t: 0 };
    war.quake = 0.5;
    dent(war, flung.to, floor, 65);
  }
  war.flung = landed ? null : flung;
}

// A sword stroke begun beside a kneeling boss becomes the finishing blow: he takes up the
// boss's axe, takes his head, then whirls the axe out through everyone left.
function finisher(war, warrior, dt, { x, y }) {
  const action = warrior.action;
  war.reaper = null;
  if (weaponOf(warrior).sky) return; // the Axe of Zeus ends him its own way (skyfall)
  warrior.canExecute = war.foes.some((f) => f.state === "yield" && f.t > 0.7 && (f.settled || f.t > 3.5) && Math.abs(f.x - x) < EXECUTE.reach && Math.abs(f.y - y) < 80);
  // a sword press saved from the fight must not spend the finishing blow unseen
  if (war.foes.some((f) => f.state === "yield" && f.t < 0.7)) warrior.queued = false;
  if (action?.name === "sword" && action.t < 0.1) {
    // not at once: he must first be seen on his knees, his axe in the earth
    const boss = war.foes.find((f) => f.state === "yield" && f.t > 0.7 && (f.settled || f.t > 3.5) && Math.abs(f.x - x) < EXECUTE.reach && Math.abs(f.y - y) < 80);
    if (boss) {
      // from the side where his axe stands, wherever the press came from
      const toward = -boss.dir;
      // stand: where he must step so his hands find the axe and its edge finds the neck
      warrior.action = { name: "execute", t: 0, foe: boss.id, dir: toward, stand: boss.x - toward * EXECUTE.stand };
      boss.doomed = true;
    }
    return;
  }
  if (action?.name !== "execute") return;
  const boss = war.foes.find((f) => f.id === action.foe);
  if (boss && boss.state === "yield") {
    if (action.t >= EXECUTE.grab) boss.picked = true;
    if (action.t >= EXECUTE.chop) {
      behead(war, boss, action.dir, { height: 118, up: 520 }); // he is on his knees, and it goes high
      boss.executed = true; // he stays upright a moment, headless
      die(war, boss, action.dir, "execute");
      dent(war, x + action.dir * 70, y, 55);
      war.quake = 0.5;
    }
  }
  // He hurls the axe: it flies far, cutting down whoever is in its path, and where it
  // bites the ground the blast takes everyone left.
  const { throw: hurl, lands, flight } = EXECUTE;
  if (action.t < hurl) return;
  const u = Math.min(1, (action.t - hurl) / (lands - hurl));
  const from = x + action.dir * 50;
  const to = from + action.dir * flight;
  const at = from + (to - from) * u;
  const height = y + 130 + (land(to) + 88 - y - 130) * u + Math.sin(Math.PI * u) * 130;
  const landed = u >= 1;
  if (!landed) war.reaper = { x: at, y: height, turn: action.dir * u * (1440 + 196), from: x };
  for (const f of war.foes) {
    if (f.state !== "dead" && !ENEMIES[f.kind].tough && (landed || (f.x - at) * action.dir < 0 && (f.x - x) * action.dir > 0)) wound(war, f, f.health, x, "reap");
  }
  if (landed && !action.planted) {
    warrior.action = { ...action, planted: true };
    war.planted = { x: to, y: land(to), dir: action.dir, t: 0 };
    war.quake = 0.55;
    dent(war, to, land(to), 70);
  }
}

// Where he comes to land: beside the Warlord, on road flat enough for both his feet, as near
// to the usual place as there is.
function landing(foe, side) {
  const flat = (at) => surface(at) > PIT && [-34, -17, 17, 34].every((d) => Math.abs(surface(at + d) - surface(at)) <= 10);
  for (const off of [0, -12, 12, -24, 24, 40, 60, -40]) {
    for (const way of [side, -side]) {
      const at = foe.x + way * (ZEUS.stand + off);
      if (flat(at) && Math.abs(surface(at) - surface(foe.x)) < 24) return { at, side: way };
    }
  }
  return { at: foe.x, side };
}

// The Axe of Zeus's finisher (spartan/zeus.js). He need not be near: he comes from the sky.
function skyfall(war, warrior) {
  const action = warrior.action;
  const holds = weaponOf(warrior).sky && !warrior.dead;
  // ready: he is on his knees and has found his place
  const ready = holds && war.foes.find((f) => f.state === "yield" && f.t > 0.7 && (f.settled || f.t > 3.5) && (f.settled || f.t > 3.5) && Math.abs(f.x - warrior.at) < war.sight);
  for (const f of war.foes) if (ENEMIES[f.kind].tough) f.skyward = holds; // (no "spear him", and no sword prompt: he has a better end waiting)
  if (holds) {
    warrior.canExecute = Boolean(ready);
    war.press = ready && action?.name !== "zeus" ? { id: ready.id } : null;
    if (war.foes.some((f) => f.state === "yield" && f.t < 0.7)) warrior.queued = false;
  } else war.press = null;
  if (ready && action?.name === "sword" && action.t < 0.1) {
    // he comes down on the side the Warlord faces, or the other if there is no footing there
    const spot = landing(ready, ready.dir);
    ready.dir = spot.side;
    warrior.action = { name: "zeus", t: 0, foe: ready.id, dir: -ready.dir, stand: spot.at, floor: ready.y, road: surface(spot.at) > PIT ? surface(spot.at) : ready.y, mark: ready.x };
    ready.doomed = true;
    war.press = null;
    return;
  }
  if (action?.name !== "zeus") return;
  const boss = war.foes.find((f) => f.id === action.foe);
  if (!boss || boss.state !== "yield") return;
  boss.doomed = true;
  boss.look = Math.max(0, Math.min(1, (action.t - ZEUS.look) / 0.8));
  const away = action.dir;
  // the throw drives him back a little on his knees
  boss.x = boss.spot = action.mark + away * slideOf(action.t);
  // blood as it goes in, as it goes deeper, and most as it comes out
  if (action.t >= ZEUS.hit && !boss.pierced) {
    boss.pierced = true;
    spurt(war, boss.x, boss.y + 104, away, 30, 1.2);
    war.quake = 0.5;
  }
  if (action.t >= ZEUS.push + 0.08 && !boss.driven) {
    boss.driven = true;
    spurt(war, boss.x - away * 12, boss.y + 100, -away, 18, 0.9);
    war.quake = Math.max(war.quake, 0.18);
  }
  if (action.t >= ZEUS.out - 0.04 && !boss.torn) {
    boss.torn = true;
    spurt(war, boss.x - away * 12, boss.y + 112, -away, 64, 1.6);
    war.quake = Math.max(war.quake, 0.35);
  }
  if (action.t >= ZEUS.falls) {
    Object.assign(boss, { smitten: true, fall: "back", skyward: false });
    die(war, boss, away, "zeus");
    dent(war, boss.x, boss.y, 120);
    war.quake = 0.6;
  }
}

// Those on each side of him line up close behind one another, all near enough to strike.
function places(war, x) {
  const spot = new Map();
  for (const side of [1, -1]) {
    war.foes
      .filter((f) => f.state !== "dead" && f.state !== "flee" && (Math.sign(f.x - x) || 1) === side)
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
      .forEach((f, n) => spot.set(f.id, 84 + n * 36 + (ENEMIES[f.kind].size - 1) * 70 + (f.lost.right ? 0 : ENEMIES[f.kind].reach ?? 0)));
  }
  return spot;
}

function moveFoe(war, warrior, foe, dt, him, place) {
  if (foe.carried) return; // he goes where the point goes
  if (foe.stilled) return void Object.assign(foe, { state: "recover", t: 0, push: 0 }); // caught between two instants
  if (foe.flight) return flying(war, foe, dt);
  if (ENEMIES[foe.kind].tough) return updateWarlord(war, warrior, foe, dt, him, place);
  const { x, y } = him;
  const kind = ENEMIES[foe.kind];
  const dx = x - foe.x;
  const far = Math.abs(dx);
  foe.t += dt;
  foe.snap = Math.max(0, foe.snap - dt);
  if (foe.state !== "dead" && foe.state !== "tumble" && !LOCKED.includes(foe.state)) foe.dir = Math.sign(dx) || foe.dir;
  let step = foe.push;
  foe.push *= Math.exp((foe.state === "tumble" ? -3.2 : -9) * dt); // one sent flying slides on
  foe.walk = 0;
  const hurt = (who, amount, from) => wound(war, who, amount, from, "kick");
  const from = foe.x;
  const ran = fleeing(war, foe, him);
  const own = ran ?? (foe.kind === "spearman" && !["dead", "maimed", "hurt", "tumble"].includes(foe.state) ? spearMoves(war, warrior, foe, dt, him) : null);
  if (foe.state !== "walk") foe.rushing = false;

  if (own !== null) {
    step += own;
  } else if (foe.state === "tumble") {
    tumbling(war, foe, dt, hurt);
  } else if (foe.state === "dead") {
    // blood keeps coming from the neck for a moment
    if (foe.beheaded && foe.t < 1.1 && Math.random() < dt * 40) spurt(war, foe.x + foe.dir * foe.t * 30, foe.y + 140 - foe.t * 100, foe.dir, 2, 0.8);
  } else if (foe.state === "stunned") {
    if (foe.t >= (foe.stunFor ?? GUARD.stuns)) [foe.state, foe.t] = ["stand", 0];
  } else if (foe.state === "maimed") {
    step -= foe.dir * 30 * Math.max(0, 1 - foe.t); // stumbles back
    if (foe.t >= 1.6) die(war, foe, -foe.dir, "cut");
  } else if (warrior.dead) {
    foe.state = "stand";
  } else if (foe.state === "walk" || foe.state === "stand") {
    // (the first enemy of all waits until the player has been told how to block)
    if (far <= place + 8 && Math.abs(y - foe.y) < 70) [foe.state, foe.t] = war.holding ? ["stand", 0] : ["windup", 0];
    else if (far > place + 8) {
      foe.rushing = foe.kind === "swordsman" && far > (foe.rushing ? place + 45 : RUSH_FROM);
      step += foe.dir * foe.power.speed * (foe.rushing ? RUSH : 1);
      foe.walk = 1;
      foe.state = "walk";
    } else foe.state = "stand";
  } else if (foe.state === "windup" && foe.t >= foe.power.windup) {
    [foe.state, foe.t, foe.hit] = ["strike", 0, false];
    foe.swings += 1;
  } else if (foe.state === "strike") {
    // the harm is done when the blade arrives, not when the swing begins
    if (!foe.hit && foe.t >= 0.07) {
      foe.hit = true;
      // step back or jump high and it cuts only air
      if (far <= Math.max(116, place + 34) && Math.abs(y - foe.y) < (ENEMIES[foe.kind].reach ? 95 : 80)) blow(war, warrior, foe, him);
    }
    if (foe.t >= kind.strike) [foe.state, foe.t] = ["recover", 0];
  } else if (foe.state === "recover" && foe.t >= foe.power.recover) [foe.state, foe.t] = ["stand", 0];
  else if (foe.state === "hurt" && foe.t >= 0.35) [foe.state, foe.t] = ["stand", 0];

  // Walk into him and he steps back to a fighting distance, so neither hides the other.
  if (!["dead", "maimed", "strike", "charge", "sweep", "tumble", "flee"].includes(foe.state) && far < 70 + (ENEMIES[foe.kind].reach ?? 0) && Math.abs(y - foe.y) < 70) step -= foe.dir * 150;

  // Stumps and javelins in a living man go on bleeding.
  const stumps = Object.keys(foe.lost);
  if (foe.state !== "dead" && stumps.length && Math.random() < dt * 14 * stumps.length) spurt(war, foe.x, foe.y + 118, -foe.dir, 1, 0.5);
  if (foe.state !== "dead" && foe.stuck.length && Math.random() < dt * 7 * foe.stuck.length) {
    const wounded = foe.stuck[Math.floor(Math.random() * foe.stuck.length)];
    spurt(war, foe.x + foe.dir * 10, foe.y + (wounded.at === "head" ? 158 : 84 + wounded.depth * 0.75), foe.dir, 1, 0.2);
  }

  foe.x += step * dt;
  const running = foe.state === "charge" ? CHARGE_SPEED : foe.state === "flee" ? 270 : foe.rushing ? foe.power.speed * RUSH : 0;
  foe.cycle = (foe.cycle + foe.walk * dt * (running ? running / 182 : foe.power.speed / 78)) % 1;
  tripsOnStone(war, foe, from, hurt);
  const floor = surface(foe.x);
  if (floor > PIT) foe.y += (floor - foe.y) * (1 - Math.exp(-14 * dt)); // hops ledges and trenches
  // thrown through the air before he lands
  if (foe.state === "tumble" && foe.t < 0.45) foe.y = floor + Math.sin((Math.PI * foe.t) / 0.45) * foe.hop;
}

function arrive(war, x, dir, viewWidth, level, kind = "swordsman") {
  const power = war.first ? { ...stats(level, ENEMIES[kind]), ...GENTLE } : stats(level, ENEMIES[kind]);
  const boss = Boolean(ENEMIES[kind].tough);
  const side = !boss && Math.random() < power.fromBehind ? -dir : dir;
  // the Warlord leaps down just in front of him; the others walk in from out of sight
  const at = footing(x + side * (boss ? 260 : viewWidth * 0.5), side);
  war.foes.push({
    id: war.next++, kind, power, x: at, y: terrain(at) + (boss ? 520 : 0), dir: -side, health: power.health, full: power.health, hit: false,
    state: boss ? "entrance" : "walk", t: 0, push: 0, walk: boss ? 0 : 1, cycle: Math.random(), swings: 0, stuck: [], lost: {}, headHits: 0, snap: 0, crush: false, seed: Math.floor(Math.random() * 1000),
    // the Warlord's own
    vy: -250, rest: 0, special: kind === "spearman" ? 1.5 : 0.5, bare: 0, attack: "thrust", guard: 0, parries: 0, slams: 0,
  });
}

// Those whose blow he turned stand helpless, whatever they were in the middle of.
function reeling(war) {
  for (const f of war.foes) {
    if (!f.reels) continue;
    f.reels = false;
    if (["dead", "yield", "tumble", "maimed"].includes(f.state)) continue;
    const { tough } = ENEMIES[f.kind];
    Object.assign(f, { state: "stunned", t: 0, stunFor: tough ? GUARD.stunsBoss : GUARD.stuns, push: tough ? 0 : -f.dir * 420, hit: true, rushing: false, walk: 0, crush: false, ...(tough && { combo: false, cuts: 0, chain: 0 }) });
  }
}

// Advances the battle by one frame. It changes `war` and `warrior`, which must be fresh copies.
// His health comes back while he is left alone. Whatever wounds him, it shows in his health,
// so that is what is watched. felt: his health as it was a frame ago.
function mend(war, warrior, dt) {
  warrior.rest = warrior.health < warrior.felt ? 0 : warrior.rest + dt;
  warrior.mending = !warrior.dead && warrior.health < HEALTH && warrior.rest >= MEND.after;
  if (warrior.mending) {
    const boss = war.foes.some((f) => ENEMIES[f.kind].tough && f.state !== "dead");
    warrior.health = Math.min(HEALTH, warrior.health + (boss ? MEND.boss : MEND.rate) * dt);
  }
  warrior.felt = warrior.health;
}

export function updateBattle(war, warrior, dt, { x, y, facing, viewWidth, crouch = 0 }) {
  const dir = facing < 0 ? -1 : 1;
  warrior.hurt = Math.max(0, warrior.hurt - dt);

  if (!warrior.dead && !war.practice) war.heat += heatFromTime(dt);
  war.sight = viewWidth;
  finisher(war, warrior, dt, { x, y });
  skyfall(war, warrior);
  impaler(war, warrior, { x, y });
  hurling(war, warrior, dt, { x, y, dir });
  swordBlows(war, warrior, x, y, dir);
  kicks(war, warrior, { x, y, dir }, (who, amount, from) => wound(war, who, amount, from, "kick"));
  javelinBlows(war, warrior);
  updateThrown(war, warrior, dt, { x, y, viewWidth }, (f, how, from) => flown(war, warrior, f, how, from, x));
  const spot = places(war, x);
  // a run broken off lets the carried man drop
  for (const f of war.foes) if (f.carried && warrior.action?.carry !== f.id) Object.assign(f, { carried: false, y: floorOf(f.x, y), hop: 0, state: f.state === "dead" ? "dead" : "tumble", t: 0.4, push: 0, downFor: undefined });
  if (warrior.action?.move !== "thousand") for (const f of war.foes) f.stilled = false;
  for (const foe of war.foes) moveFoe(war, warrior, foe, dt, { x, y, dir }, spot.get(foe.id));
  // a finishing blow that never came leaves him free to rise again
  if (!["execute", "impale", "zeus"].includes(warrior.action?.name)) for (const f of war.foes) f.doomed = false;
  // nobody holding him: he drops out of the empty air and staggers clear
  if (warrior.knock?.kind === "held" && !war.foes.some((f) => f.state === "hold")) warrior.knock = { kind: "stagger", t: 0, dir: warrior.knock.dir };
  updateWaves(war, warrior, dt, { x, y, dir });
  updateAxe(war, warrior, dt, { x, y, dir, crouch });
  war.quake = Math.max(0, war.quake - dt);
  if (war.trophy && (war.trophy = { ...war.trophy, t: war.trophy.t + dt }).t > 25) war.trophy = null;
  if (war.planted && (war.planted = { ...war.planted, t: war.planted.t + dt }).t > 20) war.planted = null;
  updateSpears(war, warrior, dt, { x, y, dir, crouch });
  reeling(war);
  updateGore(war, dt);

  let fell = false;
  const before = war.kills, beaten = [];
  for (const foe of war.foes) {
    if (foe.state === "dead" && !foe.counted) {
      foe.counted = true;
      fell = true;
      war.kills += 1;
      beaten.push(foe);
      // a new player's first victory is always a great one
      if (war.first) {
        const away = Math.sign(foe.x - x) || 1;
        if (!foe.beheaded) behead(war, foe, away, { up: 540 });
        war.first = false;
        war.finale = { id: war.next++, x: foe.x, y: foe.y, dir: away };
      }
      war.heat += heatFromKill;
    }
  }
  tally(war, warrior, beaten, dt); // (before those who ran are added to them: they pay nothing)
  mend(war, warrior, dt);
  loseNerve(war, fell, { x });
  // one who got away counts as beaten
  for (const f of war.foes) {
    if (f.state === "flee" && Math.abs(f.x - x) > viewWidth * 0.75) {
      f.gone = true;
      war.kills += 1;
      beaten.push({ kind: f.kind, x: x + dir * 220 }); // what they drop as they run lies ahead
      war.heat += heatFromKill;
    }
  }
  if (!war.practice) dropFinds(war, warrior, beaten, before);
  updateFinds(war, warrior, dt, { x, y, crouch });
  war.foes = war.foes.filter((f) => !f.gone && Number.isFinite(f.x) && Number.isFinite(f.y) && !(f.state === "dead" && f.t > (war.lite ? CORPSE_LASTS / 2 : CORPSE_LASTS)) && Math.abs(f.x - x) < 2400);

  const level = levelOf(war.heat);
  war.level = level;
  // those the Warlord roared for, one from each side of the road
  for (; war.summon > 0; war.summon--) arrive(war, x, war.summon % 2 ? dir : -dir, viewWidth, level, "swordsman");

  // Reinforcements. A badly hurt man gets a little longer to breathe.
  const now = stats(level, ENEMIES.swordsman);
  const living = war.foes.filter((f) => f.state !== "dead" && !f.scared);
  const boss = living.some((f) => ENEMIES[f.kind].tough);
  // While the Warlord fights no one new arrives: those already here stay, and that is all.
  const room = !boss && living.length < (war.first ? 1 : now.together);
  if (war.practice) {
    // the chosen one, alone, and another only if they are somehow left behind
    if (!war.foes.length && (war.wait -= dt) <= 0) {
      arrive(war, x, dir, viewWidth, 1, war.practice);
      war.foes[0].calm = war.foes[0].power;
      war.wait = 1;
    }
  } else if (!warrior.dead && !boss && war.kills >= war.nextBoss) {
    // the field is his: anyone not yet in sight never arrives, and one only just in sight runs
    const off = (f) => Math.abs(f.x - x) - 70;
    war.foes = war.foes.filter((f) => f.state === "dead" || off(f) < viewWidth * IN_SIGHT);
    for (const f of war.foes) if (f.state !== "dead" && off(f) + 70 >= viewWidth * 0.45) f.scared = true;
    arrive(war, x, dir, viewWidth, level, "champion");
    war.nextBoss = war.kills + BOSS_EVERY;
    war.wait = 6;
  } else if (!warrior.dead && room) {
    war.wait -= dt;
    if (war.wait <= 0) {
      // one spearman at a time, among the swordsmen
      const spear = war.kills >= war.nextSpear && !living.some((f) => f.kind === "spearman");
      if (spear) war.nextSpear = war.kills + SPEAR_EVERY;
      arrive(war, x, dir, viewWidth, level, spear ? "spearman" : "swordsman");
      war.wait = now.wait + Math.random() * 1.5 + (warrior.health < 30 ? 2 : 0);
    }
  }
}
