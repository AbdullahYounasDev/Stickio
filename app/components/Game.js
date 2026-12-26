"use client";

import { useEffect, useRef, useState } from "react";
import { createBackdrop, GROUND } from "./backdrop/paint";
import { createGovernor } from "./performance/governor";
import { createMeter } from "./performance/meter";
import { Pad, useMusic } from "./Controls";
import { setMusicVolume } from "./music";
import FallenScreen from "./menu/FallenScreen";
import GameMenu from "./menu/GameMenu";
import { keepBest, readBest } from "./menu/records";
import Gear from "./menu/Gear";
import Overlay from "./menu/Overlay";
import { MISSIONS } from "./story/chapter1";
import { startMission, starsFor, updateMission } from "./story/mission";
import { keepStars } from "./story/progress";
import Result from "./story/Result";
import LINES from "./story/lines.json";
import Talk from "./story/Talk";
import { sfx } from "./sfx";
import { spartanSounds, warSounds } from "./spartan/sounds";
import { MARCH, RUN_SPEED, updateWarrior, WARRIOR } from "./spartan/controller";
import { knockSpeed } from "./spartan/knock";
import { PowerGauge } from "./spartan/Effects";
import { BATTLE, updateBattle } from "./enemies/battle";
import { ENEMIES, HEALTH, SHIELD } from "./enemies/types";
import { heatAfterFall } from "./enemies/difficulty";
import { STANCE } from "./spartan/moves";
import { viewOf, zoomFor } from "./camera/zoom";
import { EXECUTE, leapOf, SWORD, ULTIMATES } from "./spartan/combos";
import { distanceOf, IMPALE, riseOf, stoopOf } from "./spartan/impale";
import { direct } from "./effects/director";
import { drawFx } from "./effects/draw";
import { busy, createFx, updateFx } from "./effects/particles";
import { ceiling, surface, terrain } from "./level";
import { footPositions, GAIT, mix } from "./pose";
import { composeScene, SCALE } from "./scene/compose";
import { paintTree } from "./scene/paintTree";

const JUMP_SPEED = 540;
const GRAVITY = 1500;
const WINDUP = 0.09; // a short dip before leaving the ground
const STEP_UP = 36; // the height limit: a log can be stepped onto, anything taller needs a jump

// The highest thing under either side of the body.
const floorAt = (x) => Math.max(surface(x - 9), surface(x + 9));

// How tall he is, standing or crouched, and whether a low barrier is in that space.
const tall = (crouch) => mix(178, 134, crouch);
const barrierAt = (x, y, body) => [-18, 0, 18].some((side) => ceiling(x + side) < y + body);

// Steepness of the ground under him. Wood and ledges are steps, not slopes.
function slopeAt(x) {
  const rise = terrain(x + 14) - terrain(x - 14);
  return Math.abs(rise) > 34 ? 0 : rise / 28;
}

// The height each foot should rest at. A foot can be a step above or below the body.
function footing({ x, y, dir, walk, crouch, cycle, run, spread }) {
  const feet = footPositions({ walk, crouch, cycle, run, spread });
  return Object.fromEntries(
    Object.entries(feet).map(([side, ahead]) => {
      const heel = x + dir * ahead * SCALE;
      const under = Math.max(surface(heel), surface(heel + dir * 14)); // the toe counts too
      return [side, Math.abs(under - y) <= STEP_UP + 6 ? under : y];
    })
  );
}

const START = {
  x: 60, camera: null, y: 0, drawY: 0, vy: 0, vx: 0, grounded: true, windup: 0, land: 0,
  walk: 0, crouch: 0, air: 0, cycle: 0, time: 0, dir: 1, facing: 1,
  feet: { right: 0, left: 0 }, slope: 0, lift: 0, clock: 0, pace: 0, run: 0, warrior: WARRIOR, zoom: null, war: BATTLE,
};

// The game's name for a key: the arrows, and the Spartan's power, sword, javelin and shield.
const ACTIONS = { ShiftLeft: "Power", ShiftRight: "Power", KeyA: "Strike", KeyS: "Throw", KeyD: "Block", KeyF: "Kick" };
const nameOf = (e) => (e.key.startsWith("Arrow") ? e.key : ACTIONS[e.code]);

// Move `value` smoothly towards `target`. A higher rate is snappier.
const ease = (value, target, rate, dt) => value + (target - value) * (1 - Math.exp(-rate * dt));

// Of Left and Right, the one pressed last is obeyed (the set keeps the order of pressing).
function steering(held) {
  let move = 0;
  for (const key of held) {
    if (key === "ArrowRight") move = 1;
    else if (key === "ArrowLeft") move = -1;
  }
  return move;
}

const nearest = (foes, x) => foes.filter((f) => f.state !== "dead" && Math.abs(f.x - x) < 600).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];

// How low he gets in the powerful strokes. phase: 0..1 through the stroke.
function braced(stroke, phase) {
  if (stroke === "comet") return phase < 0.16 || (phase > 0.62 && phase < 0.76) ? 0.9 : 0;
  if (stroke === "phalanx") return phase > 0.22 && phase < 0.45 ? 0.85 : 0;
  return stroke === "judgement" && phase > 0.54 && phase < 0.84 ? 0.9 : 0;
}

// How low he gets at each part of the finisher.
function stoop(t) {
  const { grab, pull, jump, down, pose } = EXECUTE;
  if (t < pull - 0.14) return t < grab + 0.2 ? 0.95 : 0.7; // down at the haft, then heaving
  if (t < pull) return 0.35;
  if (t < jump) return 0.85; // gathering to spring
  return t > down - 0.06 && t < pose - 0.15 ? 0.95 : 0; // landing deep, and holding it
}

// How things stand when the game begins: the endless road, practice, or a story mission.
function opening(practice, mission) {
  if (!mission) return { ...START, war: { ...BATTLE, practice } };
  const { x, y, war, warrior } = startMission(mission);
  return { ...START, x, y, drawY: y, feet: { right: y, left: y }, war, warrior };
}

// The world's seed is already chosen (see App).
export default function Game({ practice, mission, settings, onRestart, onMenu, onNext }) {
  const [man, setMan] = useState(() => opening(practice, mission));
  const [earned, setEarned] = useState(null); // the stars, once a mission is won
  // The menu showing, if any (see menu/GameMenu). The game stands still while one is up.
  const [screen, setScreen] = useState(null);
  const screenRef = useRef(null);
  const beneath = useRef(null); // where Back leads from settings or a question
  const uprightRef = useRef(false); // a phone held in portrait: the game waits
  const deadRef = useRef(false);
  const [keys] = useState(() => new Set()); // held arrows, from the keyboard or the buttons
  const [upright, setUpright] = useState(false);
  const [before, setBefore] = useState({ kills: 0, level: 1 }); // the best when this life began
  const sceneRef = useRef(null); // and the land and the figures here
  const meterRef = useRef(null);
  const qualityRef = useRef(settings.quality);
  qualityRef.current = settings.quality;
  const canvasRef = useRef(null); // the effects are painted here, outside React

  const show = (next) => {
    if (next === screenRef.current) return;
    // settings and questions lead back to where they were opened from
    beneath.current = next && next !== "pause" ? screenRef.current : null;
    if (next && !screenRef.current) {
      keys.clear();
      sfx.hush();
    }
    screenRef.current = next;
    setScreen(next);
  };
  const back = () => {
    screenRef.current = beneath.current;
    beneath.current = null;
    setScreen(screenRef.current);
  };
  // Looking away pauses the game, and it waits to be resumed.
  const interrupt = () => !screenRef.current && !deadRef.current && show("pause");

  useEffect(() => setBefore(readBest()), []);

  useEffect(() => {
    let sceneWidth = 1000;
    let state = opening(practice, mission);
    let last = performance.now();
    let frame;
    // A phone starts on the light setting; a slow machine drops to it by itself.
    const fx = createFx(matchMedia("(pointer: coarse)").matches);
    const govern = createGovernor(fx.low);
    const measure = createMeter();
    const backdrop = createBackdrop();
    let painted = false, skip = false, told = 0;
    let voiced = null; // the story line whose voice has been started
    if (state.war.story?.queue) sfx.ready(Object.keys(LINES));

    // The land first, then everyone on it, on one canvas.
    const paintScene = () => {
      const canvas = sceneRef.current;
      const ctx = canvas?.getContext("2d", { alpha: false });
      if (!ctx) return;
      const ratio = Math.min(fx.low ? 1.5 : 2, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      const { view, camera, art, jolt } = composeScene({ ...state, lite: fx.low }, sceneWidth);
      const s = height / view.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate(jolt[0] * ratio, jolt[1] * ratio); // the shake of a heavy blow
      const shaken = ctx.getTransform();
      backdrop(ctx, { camera, lift: state.lift, time: state.time, view });
      ctx.setTransform(s, 0, 0, s, (width - view.width * s) / 2 + shaken.e, -view.top * s + shaken.f);
      ctx.miterLimit = 4;
      paintTree(ctx, art);
    };

    const paint = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!ctx || (!painted && !busy(fx))) return;
      painted = busy(fx);
      const ratio = fx.low ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      const view = viewOf(state.zoom ?? 1, sceneWidth, GROUND);
      const s = height / view.height;
      const camera = state.camera ?? state.x - view.width / 2;
      drawFx(ctx, fx, { s, width, height, at: (x, y) => [(x - camera) * s, (GROUND + state.lift - y - view.top) * s] });
    };

    const resize = () => {
      sceneWidth = (600 * window.innerWidth) / window.innerHeight;
      paintScene(); // a paused game is redrawn too
    };
    const down = (e) => {
      const pause = e.key === "p" || e.key === "P";
      if (screenRef.current) {
        // the keys belong to the menu now
        if (e.key === "Escape") return screenRef.current === "pause" ? show(null) : back();
        if (pause && screenRef.current === "pause") show(null);
        return;
      }
      if (pause || e.key === "Escape") return show("pause");
      if (state.war.story?.talk && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        if (!e.repeat) keys.add("Next");
        return;
      }
      const code = nameOf(e);
      if (!code) return;
      e.preventDefault();
      keys.add(code);
    };
    const up = (e) => keys.delete(nameOf(e));
    const clear = () => keys.clear();
    const away = () => {
      clear();
      interrupt();
    };
    const hidden = () => document.hidden && away();

    const tick = (now) => {
      // up to a fifteenth of a second, so that a slow phone does not play in slow motion
      let dt = Math.min((now - last) / 1000, 1 / 15);
      const frameTime = (now - last) / 1000;
      // a device that cannot keep up is given less to draw
      const { low, half } = govern(frameTime, qualityRef.current);
      fx.low = low;
      last = now;

      let { x, camera, y, drawY, vy, vx, grounded, windup, land, walk, crouch, air, cycle, time, dir, facing, feet, slope, lift, clock, pace: wind, run, warrior, zoom, war, lite } = state;
      if (screenRef.current || uprightRef.current || state.war.story?.over) {
        voiced = null; // a line cut off by a pause is said again
        frame = requestAnimationFrame(tick);
        return;
      }
      // A heavy blow holds the picture for an instant.
      if (fx.freeze > 0) {
        fx.freeze -= dt;
        updateFx(fx, dt * 0.25);
        paint();
        frame = requestAnimationFrame(tick);
        return;
      }
      // Time itself slows as the boss's axe comes down on him.
      const doing = warrior.action?.name === "execute" ? warrior.action.t : null;
      if (doing !== null && doing > EXECUTE.chop - 0.22 && doing < EXECUTE.chop + 0.16) dt *= 0.3;
      // and as the sword from the sky falls
      const falling = warrior.action?.move === "judgement" ? warrior.action.t / SWORD.judgement.time : 0;
      if (falling > 0.43 && falling < 0.56) dt *= 0.45;
      const spearing = warrior.action?.name === "impale" ? warrior.action.t : null;
      if (spearing !== null && spearing > IMPALE.jump - 0.04 && spearing < IMPALE.pierce + 0.14) dt *= 0.3;
      // Rising again after a defeat.
      if (warrior.dead && keys.delete("Revive")) {
        warrior = { ...WARRIOR, spent: warrior.spent };
        setBefore(readBest());
        // the battle starts again, a little easier than where he fell
        const heat = heatAfterFall(war.heat);
        war = { ...BATTLE, heat, level: 1 + Math.floor(heat), deaths: war.deaths + 1, broken: war.broken }; // smashed stays smashed
      }
      // the beaten give no orders, and a story may be doing the leading (story.allow)
      const allow = war.story?.allow;
      const held = warrior.dead ? new Set() : allow ? new Set([...keys].filter((k) => allow.includes(k))) : keys;
      const near = war.foes.filter((f) => f.state !== "dead" && Math.abs(f.x - x) < 700);

      warrior = updateWarrior({ ...warrior, foesNear: near.length }, held, dt, { x, y: drawY, facing, crouch, grounded });
      run = warrior.run;
      const trip = warrior.trip;
      let move = steering(held);
      if (allow && !allow.length) {
        move = war.story.move;
        if (war.story.face) dir = war.story.face;
      }
      // Some sword moves carry his body with them.
      const stroke = warrior.action?.name === "sword" ? warrior.action.move : null;
      const phase = stroke ? warrior.action.t / SWORD[stroke].time : 0;
      let boost = 0; // a speed that overrides his own
      if (stroke === "wheel" && phase > 0.08 && phase < 0.78) [move, boost] = [dir, 520];
      if (stroke === "comet" && phase > 0.16 && phase < 0.62) [move, boost] = [dir, 1250];
      else if (ULTIMATES.has(stroke)) move = 0; // he stands to call it
      if (stroke === "dive" && phase > 0.3 && !grounded) vy = Math.min(vy, -640);
      if (warrior.leap && grounded && !barrierAt(x, y, 280)) [vy, grounded] = [warrior.leap, false];
      // A stumble slows him; a fall leaves only the slide of a runner.
      if (trip) move = trip.kind === "stumble" ? move * 0.35 : trip.running && trip.t < 0.25 ? dir * 0.5 : 0;
      // He only sits when you sit him. If you let go while he is under a barrier, there is
      // no room to stand, so he stays as you left him until he is out.
      const noRoom = crouch > 0.5 && ceiling(x) < y + tall(0);
      const crouching = grounded && (held.has("ArrowDown") || noRoom);

      // Finishing a boss, he faces him and does not wander.
      const executing = warrior.action?.name === "execute";
      const impaling = warrior.action?.name === "impale";
      if (executing || impaling) [move, dir] = [0, warrior.action.dir];
      if (warrior.action?.name === "kick" || warrior.annoyed > 0) move = 0; // he stands to do it
      // A great blow takes him where it will, still facing the one who dealt it.
      const { knock } = warrior;
      if (knock) {
        const speed = knockSpeed(knock); // slowing as he goes
        [move, boost, dir] = [speed ? knock.dir : 0, speed, -knock.dir];
        // seized: drawn in to the fist that holds him
        if (knock.kind === "held" && Math.abs(knock.at - x) > 4) [move, boost] = [Math.sign(knock.at - x), Math.min(600, Math.abs(knock.at - x) * 14)];
      }
      // He faces where he walks, and may still turn while a plain stroke is only being drawn back.
      const early = ["cut", "thrust", "spin"].includes(stroke) && phase < SWORD[stroke].at;
      if (move && !trip && !knock && (!stroke || early)) dir = move;
      // Behind a raised shield he keeps facing the enemy, and steps back without turning.
      // Calling an ultimate, he first turns to those it is meant for.
      const guarding = held.has("Block") && !trip && !stroke && crouch < 0.5;
      const calling = ((stroke === "judgement" || stroke === "phalanx") && warrior.action.t < 0.05) || (warrior.action?.name === "hurl" && warrior.action.t < 0.05);
      const foe = (guarding || calling) && nearest(war.foes, x);
      if (foe) dir = Math.sign(foe.x - x) || dir;
      facing = ease(facing, dir, 30, dt); // a quick turn

      if (grounded && !windup && !trip && !knock && !ULTIMATES.has(stroke) && !executing && !impaling && held.has("ArrowUp") && !crouching && !barrierAt(x, y, 280)) windup = WINDUP;
      if (windup) {
        windup -= dt;
        if (windup <= 0) {
          windup = 0;
          vy = JUMP_SPEED;
          grounded = false;
        }
      }

      // The camera stands back for a crowd, and moves in when the Warlord is upon him (camera/zoom.js).
      const giant = near.some((f) => f.kind === "champion" && Math.abs(f.x - x) < 430);
      const wanted = war.story?.zoom ?? zoomFor({ troops: near.length, giant });
      zoom = zoom === null ? wanted : ease(zoom, wanted, war.story?.zoom ? 3 : 2, dt);
      const viewWidth = sceneWidth / zoom;

      // Across: walls, ledges and wood stop him unless he is high enough.
      const speed = mix(mix(GAIT.walk.speed, GAIT.crouch.speed, crouch) * MARCH, RUN_SPEED, run) * (1 - 0.35 * warrior.block * (1 - crouch)) * (war.story?.slow ?? 1); // slower walking behind a raised shield
      const climb = grounded ? slopeAt(x) * move : 0; // slower uphill, quicker downhill
      const pace = speed * (1 - Math.max(-0.2, Math.min(0.35, climb * 0.4)));
      // speed up and slow down gently, but answer at once when he is told to turn back
      vx = ease(vx, move * (boost || pace), boost ? 18 : move * vx < 0 ? 28 : 11, dt);
      const next = x + vx * dt;
      const front = next + Math.sign(vx) * 15;
      // Walls, ledges and wood stop him; enemies do not, he passes among them. The charge and
      // the somersault carry him over everything.
      if (stroke === "comet" || stroke === "wheel") x = next;
      // flung, he stops well short of anything solid, so that no part of him goes into it
      else if (warrior.knock && vx && surface(next + Math.sign(vx) * 60) > y + 30) vx = 0;
      else if (vx && (surface(front) > y + STEP_UP || ceiling(front) < y + tall(crouch))) vx = 0;
      else x = next;

      // The finisher moves him itself: a step to the axe, then the leap.
      const act = executing ? warrior.action : null;
      if (act) {
        const { u } = leapOf(act.t);
        x = u > 0 ? act.stand - act.dir * (EXECUTE.strike - EXECUTE.stand) * u : ease(x, act.stand, 14, dt);
      }

      const spear = impaling ? warrior.action : null;
      if (spear) {
        const mark = spear.at - spear.dir * distanceOf(spear.t);
        x = spear.t > IMPALE.jump ? mark : ease(x, mark, 14, dt);
      }

      // Up and down.
      const floor = floorAt(x);
      if (grounded && floor >= y - STEP_UP) {
        y = floor; // follow slopes and small steps
      } else {
        grounded = false;
        vy -= GRAVITY * dt;
        y += vy * dt;
        if (vy <= 0 && y <= floor) {
          y = floor;
          vy = 0;
          grounded = true;
          land = 1; // bend the knees to absorb the landing
        }
      }
      land = ease(land, 0, 9, dt);
      if (act && act.t >= EXECUTE.jump && act.t < EXECUTE.down + 0.1) {
        const { height } = leapOf(act.t);
        [y, vy] = [floorAt(x) + height, 0];
        if (grounded && height > 2) grounded = false;
        else if (!grounded && height <= 2) [grounded, land] = [true, 1];
      }
      if (spear && spear.t >= IMPALE.jump && spear.t < IMPALE.down + 0.1) {
        const height = riseOf(spear.t);
        [y, vy] = [floorAt(x) + height, 0];
        if (grounded && height > 2) grounded = false;
        else if (!grounded && height <= 2) [grounded, land] = [true, 1];
      }
      // Step exactly as far as the body travels, so the feet never skate.
      const stride = mix(mix(GAIT.walk.stride, GAIT.crouch.stride, crouch), GAIT.run.stride, run);
      const stance = mix(mix(GAIT.walk.stance, GAIT.crouch.stance, crouch), GAIT.run.stance, run);
      // stepping backwards, the legs run their cycle the other way
      if (grounded) cycle = (cycle + ((vx * dir < 0 ? -1 : 1) * Math.abs(vx) * dt) / ((stride / stance) * SCALE) + 1) % 1;

      walk = ease(walk, grounded ? Math.min(1, Math.abs(vx) / (speed * 0.7)) : 0, 14, dt);
      const down = warrior.dead || (trip?.kind === "fall" && trip.t < 1.15); // on the ground after a fall
      const dip = Math.max(crouching || down ? 1 : 0, warrior.pickup > 0 ? 0.8 : 0, executing ? stoop(warrior.action.t) : 0, impaling ? stoopOf(warrior.action.t) : 0, stroke ? braced(stroke, phase) : 0, windup ? 0.55 : 0, land * 0.6);
      crouch = ease(crouch, dip, windup ? 30 : 13, dt);
      air = ease(air, grounded ? 0 : 1, 12, dt);
      time += dt;
      if (!warrior.dead) clock += dt; // the score's clock stops when he falls

      // Feet and body glide between heights instead of snapping to them.
      if (grounded) {
        const target = footing({ x, y, dir, walk, crouch, cycle, run, spread: STANCE });
        const follow = (from, to) => ease(from, to, to > from ? 24 : 14, dt); // lift fast, set down softly
        feet = { right: follow(feet.right, target.right), left: follow(feet.left, target.left) };
        // The body rests on the lower foot and rises a little towards the higher one.
        const low = Math.min(feet.right, feet.left);
        const high = Math.max(feet.right, feet.left);
        const share = mix(0.25, 0.05, Math.min(1, Math.abs(slopeAt(x)) * 2.5));
        drawY = ease(drawY, low + (high - low) * share, 12, dt);
      } else {
        drawY = y;
        feet = { right: y, left: y };
      }

      slope = ease(slope, grounded ? slopeAt(x) * facing : 0, 10, dt);
      lift = ease(lift, Math.max(0, drawY - 50) * 0.85, 5, dt); // rise with him up a mountain

      wind = ease(wind, Math.min(1, Math.abs(vx) / 130), 3, dt); // lifts his scarf

      // Fresh copies, which the war may change.
      warrior = { ...warrior };
      war = { ...war, lite: fx.low, waves: [...war.waves], foes: war.foes.map((f) => ({ ...f })), story: war.story && { ...war.story } };
      updateBattle(war, warrior, dt, { x, y: drawY, facing, viewWidth, crouch });
      // no one falls in practice
      if (practice) Object.assign(warrior, { health: HEALTH, shield: SHIELD });
      const { story } = war;
      if (story) {
        updateMission(war, warrior, dt, { x, y: drawY, crouch, speed: Math.abs(vx) }, keys);
        // the story may carry him somewhere else, behind a dark screen
        if (story.warp != null) {
          [x, y, drawY, vx, vy, camera, grounded] = [story.warp, 0, 0, 0, 0, null, true];
          feet = { right: 0, left: 0 };
          story.warp = null;
        }
        if (story.talk?.id !== voiced) {
          voiced = story.talk?.id;
          if (voiced) sfx.say(voiced);
          else sfx.hush();
        }
        // won: nothing can take it from them, and the last blow is seen out
        if (story.status === "won") {
          Object.assign(warrior, { dead: false, health: Math.max(1, warrior.health) });
          const finishing = warrior.action?.name === "execute" || warrior.action?.name === "impale";
          if (!finishing && story.t - story.wonAt > 1.2) {
            story.over = true;
            const stars = starsFor(war, warrior);
            keepStars(story.id, stars.filter(Boolean).length);
            setEarned(stars);
            setMan({ ...state, x, y, drawY, warrior, war });
          }
        }
      }

      // The camera follows, showing a little more of what lies ahead.
      // (a story scene holds the camera on what matters)
      const target = war.story?.focus != null ? war.story.focus - viewWidth / 2 : x - viewWidth * (0.5 - 0.08 * facing);
      camera = camera === null ? (war.story?.focus != null ? target : x - viewWidth / 2) : ease(camera, target, 4, dt);

      const before = state;
      state = { x, camera, y, drawY, vy, vx, grounded, windup, land, walk, crouch, air, cycle, time, dir, facing, feet, slope, lift, clock, pace: wind, run, warrior, zoom, war, lite };
      [...spartanSounds(before, state), ...warSounds(before.war, war)].forEach((name) => sfx.play(name));
      direct(fx, before, state, dt);
      updateFx(fx, dt);
      measure(meterRef.current, frameTime, () => `${state.war.foes.length} enemies · ${state.war.blood.length} drops · ${fx.parts.length} sparks · ${fx.low ? "low" : "high"}${half ? ", half rate" : ""}`);
      skip = half && !skip;
      if (!skip) {
        state.lite = fx.low;
        paint();
        paintScene();
        // The bars and numbers need not change sixty times a second.
        if (now - told > 100 || state.warrior.dead !== before.warrior.dead) {
          told = now;
          setMan(state);
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const portrait = matchMedia("(orientation: portrait) and (pointer: coarse)");
    const turned = () => {
      uprightRef.current = portrait.matches;
      setUpright(portrait.matches);
      clear();
      if (portrait.matches) interrupt();
    };
    turned();
    portrait.addEventListener("change", turned);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", hidden);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      sfx.hush();
      portrait.removeEventListener("change", turned);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [keys, practice, mission]);

  // in settings it plays on, so that its level can be heard
  useMusic(settings.music && (!screen || screen === "settings") && !upright);
  // the music stands back while someone is speaking
  const talking = Boolean(man.war.story?.talk);
  useEffect(() => setMusicVolume(settings.musicLevel * (talking ? 0.4 : 1)), [talking, settings.musicLevel]);
  const { dead } = man.warrior;
  deadRef.current = dead;
  const { kills, level } = man.war;
  useEffect(() => {
    if (!mission) keepBest(kills, level);
  }, [kills, level, mission]);
  const next = mission && MISSIONS[MISSIONS.indexOf(mission) + 1];

  return (
    <>
    <div className="hud left">{mission ? mission.name : practice ? `Practice · ${ENEMIES[practice].name}` : "Sparta · The Hoplite"}</div>
    {mission && <div className={`shade ${man.war.story?.sky ?? mission.sky}`} aria-hidden="true" />}
    {man.war.story?.queue && !earned && <Talk story={man.war.story} keys={keys} />}
    {man.war.story?.objective && !earned && <div className="objective" role="status">{man.war.story.objective}</div>}
    {earned && <Result mission={mission} earned={earned} last={!next} onNext={() => onNext(next)} onAgain={onRestart} onMap={onMenu} />}
    <div className="hud right">
      <span>{Math.floor(man.clock)} s</span>
      <button onClick={(e) => { show("pause"); e.currentTarget.blur(); }}>❚❚ Pause</button>
      <button className="gear" aria-label="Settings" onClick={(e) => { show("settings"); e.currentTarget.blur(); }}>
        <Gear />
      </button>
    </div>
    <PowerGauge warrior={man.warrior} kills={kills} level={level} />
    {dead && !mission && <FallenScreen level={level} kills={kills} seconds={man.clock} before={before} onRise={() => keys.add("Revive")} onQuit={onMenu} />}
    {dead && mission && (
      <Overlay title="You have fallen">
        <p>{mission.name} is not over yet.</p>
        <button autoFocus onClick={onRestart}>Try again</button>
        <button onClick={onMenu}>Map</button>
      </Overlay>
    )}
    {settings.actions && <Pad keys={keys} warrior={man.warrior} only={man.war.story?.allow} />}
    {screen && <GameMenu screen={screen} settings={settings} onScreen={show} onBack={back} onRestart={onRestart} onQuit={onMenu} />}
    {settings.meter && <div ref={meterRef} className="meter-readout">measuring…</div>}
    <canvas ref={sceneRef} className="scene" aria-hidden="true" />
    <canvas ref={canvasRef} className="fx" aria-hidden="true" />
    </>
  );
}
