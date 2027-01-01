// Which sounds the Spartan makes between one frame of the game and the next.
import { cueOf } from "../enemies/cues";
import { EXECUTE, SWORD, TAUNT, ULTIMATES, PLUNGE } from "./combos";
import { HURL, IMPALE } from "./impale";
import { EQUIPMENT } from "./equipment";
import { STORM } from "./weapons";
import { ZEUS } from "./zeus";

export function spartanSounds(before, after) {
  const sounds = [];
  const was = before.warrior, is = after.warrior;

  // A footfall each time one foot or the other takes the weight.
  if (after.grounded && after.walk > 0.35 && Math.floor(before.cycle * 2) !== Math.floor(after.cycle * 2)) {
    sounds.push(is.run > 0.5 ? "runStep" : "step");
  }
  if (before.grounded && !after.grounded && after.vy > 0) sounds.push("jump");
  if (!before.grounded && after.grounded && before.vy < -120) sounds.push("land");

  if (is.action?.name === "execute") {
    const last = was.action?.name === "execute" ? was.action.t : -1;
    const passed = (moment) => last < moment && is.action.t >= moment;
    const { grab, pull, jump, chop, down, pose, throw: hurl, lands } = EXECUTE;
    if (passed(0)) sounds.push("warHorn");
    if (passed(grab)) sounds.push("draw");
    if (passed(pull - 0.1)) sounds.push("land", "warcry");
    if (passed(jump)) sounds.push("jump");
    if (passed(chop - 0.14)) sounds.push("spin");
    if (passed(chop)) sounds.push("behead", "slam");
    if (passed(down)) sounds.push("land");
    if (passed(pose)) sounds.push("warcry");
    if (passed(hurl)) sounds.push("throw", "spin");
    if (passed(lands)) sounds.push("slam");
  } else if (is.action?.name === "impale") {
    const last = was.action?.name === "impale" ? was.action.t : -1;
    const passed = (moment) => last < moment && is.action.t >= moment;
    if (passed(0)) sounds.push("warHorn");
    if (passed(IMPALE.grab)) sounds.push("draw");
    if (passed(IMPALE.stab)) sounds.push("thrust", "headshot");
    if (passed(IMPALE.jump)) sounds.push("jump", "warcry");
    if (passed(IMPALE.pierce)) sounds.push("behead", "slam");
    if (passed(IMPALE.down)) sounds.push("land");
    if (passed(IMPALE.pose)) sounds.push("armyCry");
  } else if (is.action?.name === "zeus") {
    const last = was.action?.name === "zeus" ? was.action.t : -1;
    const passed = (moment) => last < moment && is.action.t >= moment;
    if (passed(0)) sounds.push("thunder");
    if (passed(ZEUS.look + 0.3)) sounds.push("rumble");
    if (passed(ZEUS.sky)) sounds.push("thunder", "warcry");
    if (passed(ZEUS.hurl)) sounds.push("throw", "axeSwing");
    if (passed(ZEUS.hit)) sounds.push("behead", "slam");
    if (passed(ZEUS.grab)) sounds.push("land");
    if (passed(ZEUS.push + 0.1)) sounds.push("groan", "spearHit");
    if (passed(ZEUS.pull)) sounds.push("draw");
    if (passed(ZEUS.out - 0.04)) sounds.push("spearHit");
    if (passed(ZEUS.bolt)) sounds.push("thunder", "slam", "break");
    if (passed(ZEUS.lands)) sounds.push("land");
  } else if (is.action?.name === "hurl") {
    if ((was.action?.name !== "hurl" || was.action.t < HURL.release) && is.action.t >= HURL.release) sounds.push("throw", "warcry");
  } else if (is.action) {
    const { name, move } = is.action;
    const time = name === "sword" ? SWORD[move].time : name === "taunt" ? TAUNT.time : EQUIPMENT.javelin.time;
    const same = was.action?.name === name && was.action.t <= is.action.t; // (held in the air, its time stands still)
    const now = is.action.t / time;
    const then = same ? was.action.t / time : -1;
    const passed = (moment) => then < moment && now >= moment;
    if (name === "sword") {
      if (ULTIMATES.has(move) && passed(0)) sounds.push("warHorn", "warcry");
      if (move === "comet" && passed(0.64)) sounds.push("slam");
      if (move === "phalanx" && passed(0.25)) sounds.push("slam");
      if (move === "judgement" && passed(0.55)) sounds.push("slam", "break");
      if (move === "wrath" && passed(0.38)) sounds.push("spearLunge");
      if (move === "wrath" && passed(0.5)) sounds.push("slam", "spearHeavy", "break");
      if (move === "olympian" && passed(SWORD.olympian.at)) sounds.push("rumble");
      if (move === "thousand" && passed(0.8)) sounds.push("twinCrash", "slam");
      if (move === "quake" && passed(SWORD[move].at + 0.08)) sounds.push("slam");
      // (a jump attack is heard as he comes down; the slam of the heavy ones is the landing's own)
      if (PLUNGE[move] ? is.action.struck && !(same && was.action.struck) : passed(SWORD[move].at)) sounds.push(SWORD[move].sound);
    } else if (name === "kick") {
      if (passed(0.2)) sounds.push("throw");
    } else if (name === "javelin") {
      if (passed(0.12)) sounds.push("draw");
      if (passed(EQUIPMENT.javelin.release)) sounds.push("throw");
    } else {
      if (TAUNT.taps.some(passed)) sounds.push(after.warrior.dropped.some((d) => d.kind === "shield") ? "swordDrop" : "tap");
      if (passed(TAUNT.cry)) sounds.push("warcry");
    }
  }
  if (is.impact && is.impact.t === 0) sounds.push(is.impact.big ? "slam" : "land");

  if (is.flying.some((j) => j.stuck && was.flying.some((o) => o.id === j.id && !o.stuck))) sounds.push("hit");
  if (was.block <= 0.5 && is.block > 0.5) sounds.push("shield");
  if (is.step && !was.step) sounds.push("dodge");
  if (is.thrown?.phase === "back" && was.thrown && was.thrown.phase !== "back") sounds.push(is.thrown.kind === "aegis" ? "aegisThrow" : "hammerThrow");
  if (is.weapon === "twins" && is.storm > was.storm && is.storm === STORM.steps) sounds.push("storm");

  // The fight.
  if (is.knock && (!was.knock || is.knock.t < was.knock.t)) sounds.push(is.knock.kind === "fall" ? "fall" : is.knock.kind === "held" ? "tap" : "land");
  if (is.blocked > was.blocked || is.annoyed > was.annoyed) sounds.push("clang");
  if (is.health < was.health) sounds.push(is.health === 0 ? "death" : "ouch");
  if (is.dropped.some((d) => d.broken) && !was.dropped.some((d) => d.broken)) sounds.push("break");

  if (is.trip && !was.trip) sounds.push(is.trip.kind === "fall" ? "fall" : "trip");
  if (is.found && is.found.id !== was.found?.id) sounds.push("found");
  // Each thing has its own clatter as it strikes the ground.
  for (const d of is.dropped) {
    if (was.dropped.some((o) => o.id === d.id && o.bounces < d.bounces && d.bounces < 4)) sounds.push(`${d.kind}Drop`);
  }
  if (is.dropped.length < was.dropped.length) sounds.push("regain");
  else if (is.javelins > was.javelins && is.flying.length < was.flying.length) sounds.push("regain");
  return sounds;
}

// The sounds his enemies make.
export function warSounds(before, after) {
  const sounds = [];
  if ((after.booted ?? 0) > (before.booted ?? 0)) sounds.push("land", "strikeHit");
  if (after.caught && after.caught.id !== before.caught?.id) sounds.push(after.caught.kind === "aegis" ? "aegisCatch" : "hammerCatch");
  // the Axe of Zeus spits where it strikes, and each bolt cracks
  if ((after.sparked ?? 0) > (before.sparked ?? 0)) sounds.push("axeHit");
  if (after.cracked && after.cracked.id !== before.cracked?.id) sounds.push("break");
  if (after.zaps?.some((z) => !before.zaps?.some((o) => o.id === z.id))) sounds.push("zap");
  if (after.anointed && after.anointed.id !== before.anointed?.id) sounds.push("thunder");
  if (after.press && !before.press) sounds.push("levelUp");
  // the Aegis rings on each it strikes, and higher at every bounce of the Ricochet
  if ((after.rung ?? 0) > (before.rung ?? 0)) sounds.push(after.ricochet && after.ricochet.id !== before.ricochet?.id ? `ring${Math.min(5, after.ricochet.count)}` : "ring1");
  if ((after.hammered ?? 0) > (before.hammered ?? 0)) sounds.push("hammerHit");
  if (after.turned && after.turned.id !== before.turned?.id) sounds.push("shieldBreak");
  // higher with each one he goes through
  if (after.skewered && after.skewered.id !== before.skewered?.id && after.skewered.count > 1) sounds.push("land", `pin${Math.min(4, after.skewered.count)}`);
  if (after.finale && after.finale.id !== before.finale?.id) sounds.push("slam", "armyCry");
  if (after.heavy && after.heavy.id !== before.heavy?.id) sounds.push(after.heavy.cross ? "twinCrash" : "spearHeavy");
  if (after.stabbed && after.stabbed.id !== before.stabbed?.id) sounds.push("spearHit");
  if (after.sliced && after.sliced.id !== before.sliced?.id) sounds.push("twinHit");
  // a weapon coming down on the road
  if (after.gear.some((g) => g.vy === 0 && before.gear.some((old) => old.id === g.id && old.vy < 0))) sounds.push("swordDrop");
  if (after.waves.some((w) => !before.waves.some((old) => old.id === w.id))) sounds.push("rumble");
    for (const foe of after.foes) {
    const was = before.foes.find((f) => f.id === foe.id);
    const boss = foe.kind === "champion";
    // one who breaks and runs; and his own cry of triumph as a head comes off
    if (foe.state === "flee" && was?.state !== "flee") sounds.push("fear");
    if (was && foe.beheaded && !was.beheaded) sounds.push("victory");
    if (!was) {
      if (boss) sounds.push("warHorn");
      continue;
    }
    if (boss) {
      if ((foe.cuts ?? 0) > (was.cuts ?? 0)) sounds.push("enemySwing");
      if ((foe.state === "grab" || foe.state === "hurl" || foe.state === "toss") && was.state !== foe.state) sounds.push("throw");
      if (foe.state === "hold" && was.state !== "hold") sounds.push("trip");
      if (foe.state === "roar" && foe.hit && !was.hit) sounds.push("roar", "warHorn");
      if (foe.rushing && Math.floor(foe.cycle * 2) !== Math.floor(was.cycle * 2)) sounds.push("land");
      if (was.state === "entrance" && foe.state !== "entrance") sounds.push("slam");
      if (foe.state === "windup" && was.state !== "windup") sounds.push(cueOf(foe) === "block" ? "warnBlock" : "warnDodge");
      if (foe.slams > was.slams || (foe.crush && foe.hit && !was.hit)) sounds.push("slam");
      if (foe.parries > was.parries) sounds.push("clang");
      if (foe.state === "stunned" && was.state !== "stunned") sounds.push("break");
      if (foe.state === "yield" && was.state !== "yield") sounds.push("break", "groan");
      if (foe.state === "taunt" && was.state !== "taunt") sounds.push("roar");
      if (foe.state === "stunned" && was.state !== "stunned") sounds.push("groan");
      // the clock ticking away
      if (foe.state === "yield" && !foe.doomed && Math.floor(foe.t) !== Math.floor(was.t)) sounds.push("tap");
    }
    if (foe.kind === "spearman") {
      if (foe.state === "windup" && was.state !== "windup" && foe.attack !== "thrust") sounds.push(cueOf(foe) === "block" ? "warnBlock" : "warnDodge");
      if (foe.state === "hurl" && was.state !== "hurl") sounds.push("throw");
      if (foe.parries > was.parries) sounds.push("clang");
    }
    if (boss && foe.state === "dead" && was.state !== "dead") sounds.push("slam", ...(foe.beheaded ? [] : ["warlordDeath"]));
    if (foe.swings > was.swings) sounds.push("enemySwing");
    if (foe.headHits > was.headHits) sounds.push("headshot");
    else if (foe.stuck.length > was.stuck.length) sounds.push("hit");
    // a man who has lost his head has no voice left to cry with
    if (foe.health < was.health) sounds.push(foe.health <= 0 && !foe.beheaded && !boss ? "enemyDeath" : "strikeHit");
    if ((foe.beheaded && !was.beheaded) || Object.keys(foe.lost).length > Object.keys(was.lost).length) sounds.push("behead");
  }
  if (after.cuts && after.cuts.at < 0.66 && after.cuts.leg !== before.cuts?.leg) sounds.push("twinCut");
  if (after.charge && !before.charge) sounds.push("armyCry"); // the phalanx is loosed
  if (after.trophy && !before.trophy) sounds.push("slam");
  if (after.level > before.level) sounds.push("levelUp");
  return sounds;
}
