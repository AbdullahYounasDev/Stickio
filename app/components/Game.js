"use client";

import { useEffect, useRef, useState } from "react";
import Background, { biomeAt, GROUND } from "./Background";
import { Weather } from "./Scenery";
import StickMan from "./StickMan";
import { dress } from "./Outfit";
import { Pad, Settings, useActions, useMusic, useMusicSetting, useSound, useSoundSetting, useMusicVolume, useSoundVolume } from "./Controls";
import { sfx } from "./sfx";
import { spartanSounds, warSounds } from "./spartan/sounds";
import { world } from "./random";
import { HERO, modOf, OVERALL } from "./characters";
import { MARCH, RUN_SPEED, updateWarrior, WARRIOR } from "./spartan/controller";
import { PowerGauge, ThrownJavelins } from "./spartan/Effects";
import { BATTLE, updateBattle } from "./enemies/battle";
import { heatAfterFall } from "./enemies/difficulty";
import BattleScene from "./enemies/BattleScene";
import { spartanPose, STANCE } from "./spartan/moves";
import { viewOf, zoomFor } from "./camera/zoom";
import Spartan from "./spartan/Spartan";
import { DroppedItems, Stones } from "./spartan/Items";
import { EXECUTE, leapOf, SWORD, ULTIMATES } from "./spartan/combos";
import { distanceOf, IMPALE, riseOf, stoopOf } from "./spartan/impale";
import { CometFlame, Phalanx, SkySword } from "./spartan/Ultimates";
import { direct } from "./effects/director";
import { drawFx } from "./effects/draw";
import { busy, createFx, updateFx } from "./effects/particles";
import { ceiling, feature, PIT, SECTION, surface, terrain } from "./level";
import { footPositions, GAIT, makePose, mix } from "./pose";

const SCALE = 0.75; // size of the man in the scene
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
  safe: { x: 60, y: 0 }, blink: 0, feet: { right: 0, left: 0 }, slope: 0, lift: 0, outfit: null, changedAt: 0, pace: 0, run: 0, warrior: WARRIOR, zoom: null, war: BATTLE,
};

// The game's name for a key: the arrows, and the Spartan's power, sword, javelin and shield.
const ACTIONS = { ShiftLeft: "Power", ShiftRight: "Power", KeyA: "Strike", KeyS: "Throw", KeyD: "Block" };
const nameOf = (e) => (e.key.startsWith("Arrow") ? e.key : ACTIONS[e.code]);

// Move `value` smoothly towards `target`. A higher rate is snappier.
const ease = (value, target, rate, dt) => value + (target - value) * (1 - Math.exp(-rate * dt));

// mod: the chosen age, or OVERALL. The world is already set up for it (see App).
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

export default function Game({ mod, onMenu }) {
  const hero = modOf(mod);
  const look = mod === OVERALL ? HERO : hero;
  const spartan = mod === "SPARTA"; // has his own moves and equipment (see spartan/)
  const [width, setWidth] = useState(1000);
  const [man, setMan] = useState(START);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const uprightRef = useRef(false); // a phone held in portrait: the game waits
  const [keys] = useState(() => new Set()); // held arrows, from the keyboard or the buttons
  const [actions, setActions] = useActions();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(false);
  menuRef.current = menu;
  const [music, setMusic] = useMusicSetting();
  const [upright, setUpright] = useState(false);
  const [sound, setSound] = useSoundSetting();
  useSound(sound);
  const [musicLevel, setMusicLevel] = useMusicVolume();
  const [soundLevel, setSoundLevel] = useSoundVolume();
  const canvasRef = useRef(null); // the effects are painted here, outside React

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    if (pausedRef.current) sfx.hush(); // a line half spoken stops with the game
    setPaused(pausedRef.current);
  };

  useEffect(() => {
    let sceneWidth = 1000;
    let state = { ...START };
    let last = performance.now();
    let frame;
    // A phone starts on the light setting; a slow machine drops to it by itself.
    const fx = createFx(matchMedia("(pointer: coarse)").matches);
    let spf = 1 / 60, painted = false, skip = false, halve = false, frames = 0;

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
      setWidth(sceneWidth);
    };
    const down = (e) => {
      if (e.target.type === "range" && e.key.startsWith("Arrow")) return; // the arrows are moving a slider
      if (e.key === "Escape" && menuRef.current) return setMenu(false);
      if (e.key === "p" || e.key === "P" || e.key === "Escape") togglePause();
      const code = nameOf(e);
      if (!code) return;
      e.preventDefault();
      keys.add(code);
    };
    const up = (e) => keys.delete(nameOf(e));
    const clear = () => keys.clear();

    const tick = (now) => {
      // up to a fifteenth of a second, so that a slow phone does not play in slow motion
      let dt = Math.min((now - last) / 1000, 1 / 15);
      spf += (Math.min((now - last) / 1000, 0.2) - spf) * 0.03;
      // once a device shows it cannot keep up, lighten the effects and redraw every other frame
      if (++frames > 90 && spf > 1 / 40) fx.low = halve = true;
      last = now;

      let { x, camera, y, drawY, vy, vx, grounded, windup, land, walk, crouch, air, cycle, time, dir, facing, safe, blink, feet, slope, lift, outfit, changedAt, pace: wind, run, warrior, zoom, war, lite } = state;
      if (pausedRef.current || uprightRef.current) {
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
      if (spartan && warrior.dead && keys.delete("Revive")) {
        warrior = { ...WARRIOR, spent: warrior.spent };
        // the battle starts again, a little easier than where he fell
        const heat = heatAfterFall(war.heat);
        war = { ...BATTLE, heat, level: 1 + Math.floor(heat), deaths: war.deaths + 1 };
      }
      const held = warrior.dead ? new Set() : keys; // the beaten give no orders
      const near = war.foes.filter((f) => f.state !== "dead" && Math.abs(f.x - x) < 700);

      if (spartan) {
        warrior = updateWarrior({ ...warrior, foesNear: near.length }, held, dt, { x, y: drawY, facing, crouch, grounded });
        run = warrior.run;
      }
      const trip = spartan ? warrior.trip : null;
      // Of Left and Right, the one pressed last is obeyed (the set keeps the order of pressing).
      let move = steering(held);
      // Some sword moves carry his body with them.
      const stroke = spartan && warrior.action?.name === "sword" ? warrior.action.move : null;
      const phase = stroke ? warrior.action.t / SWORD[stroke].time : 0;
      let boost = 0; // a speed that overrides his own
      if (stroke === "wheel" && phase > 0.08 && phase < 0.78) [move, boost] = [dir, 520];
      if (stroke === "comet" && phase > 0.16 && phase < 0.62) [move, boost] = [dir, 1250];
      else if (ULTIMATES.has(stroke)) move = 0; // he stands to call it
      if (stroke === "dive" && phase > 0.3 && !grounded) vy = Math.min(vy, -640);
      if (spartan && warrior.leap && grounded && !barrierAt(x, y, 280)) [vy, grounded] = [warrior.leap, false];
      // A stumble slows him; a fall leaves only the slide of a runner.
      if (trip) move = trip.kind === "stumble" ? move * 0.35 : trip.running && trip.t < 0.25 ? dir * 0.5 : 0;
      // He only sits when you sit him. If you let go while he is under a barrier, there is
      // no room to stand, so he stays as you left him until he is out.
      const noRoom = crouch > 0.5 && ceiling(x) < y + tall(0);
      const crouching = grounded && (held.has("ArrowDown") || noRoom);

      // Finishing a boss, he faces him and does not wander.
      const executing = spartan && warrior.action?.name === "execute";
      const impaling = spartan && warrior.action?.name === "impale";
      if (executing || impaling) [move, dir] = [0, warrior.action.dir];
      // He faces where he walks, and may still turn while a plain stroke is only being drawn back.
      const early = ["cut", "thrust", "spin"].includes(stroke) && phase < SWORD[stroke].at;
      if (move && !trip && (!stroke || early)) dir = move;
      // Behind a raised shield he keeps facing the enemy, and steps back without turning.
      // Calling an ultimate, he first turns to those it is meant for.
      const guarding = spartan && held.has("Block") && !trip && !stroke && crouch < 0.5;
      const calling = ((stroke === "judgement" || stroke === "phalanx") && warrior.action.t < 0.05) || (warrior.action?.name === "hurl" && warrior.action.t < 0.05);
      const foe = (guarding || calling) && nearest(war.foes, x);
      if (foe) dir = Math.sign(foe.x - x) || dir;
      facing = ease(facing, dir, 30, dt); // a quick turn

      if (grounded && !windup && !trip && !ULTIMATES.has(stroke) && !executing && !impaling && held.has("ArrowUp") && !crouching && !barrierAt(x, y, 280)) windup = WINDUP;
      if (windup) {
        windup -= dt;
        if (windup <= 0) {
          windup = 0;
          vy = JUMP_SPEED;
          grounded = false;
        }
      }

      // Sparta pulls the camera back; enemies will later move it further (camera/zoom.js).
      // moving in close when the Warlord is upon him
      const giant = near.some((f) => f.kind === "champion" && Math.abs(f.x - x) < 430);
      const wanted = spartan ? zoomFor({ troops: near.length, giant }) : 1;
      zoom = zoom === null ? wanted : ease(zoom, wanted, 2, dt);
      const viewWidth = sceneWidth / zoom;

      // Across: walls, ledges and wood stop him unless he is high enough.
      const speed = mix(mix(GAIT.walk.speed, GAIT.crouch.speed, crouch) * (spartan ? MARCH : 1), RUN_SPEED, run) * (spartan ? 1 - 0.35 * warrior.block * (1 - crouch) : 1); // slower walking behind a raised shield
      const climb = grounded ? slopeAt(x) * move : 0; // slower uphill, quicker downhill
      const pace = speed * (1 - Math.max(-0.2, Math.min(0.35, climb * 0.4)));
      // speed up and slow down gently, but answer at once when he is told to turn back
      vx = ease(vx, move * (boost || pace), boost ? 18 : move * vx < 0 ? 28 : 11, dt);
      const next = x + vx * dt;
      const front = next + Math.sign(vx) * 15;
      // Walls, ledges and wood stop him; enemies do not, he passes among them. The charge and
      // the somersault carry him over everything.
      if (stroke === "comet" || stroke === "wheel") x = next;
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
        if (vy <= 0 && y <= floor && floor > PIT) {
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
      // Remember the last spot well clear of a trench. Falling returns him there.
      if (grounded && surface(x - 36) > PIT && surface(x + 36) > PIT && !barrierAt(x, y, tall(0))) safe = { x, y };
      if (y < -180) {
        ({ x, y } = safe);
        drawY = y;
        feet = { right: y, left: y };
        vx = vy = 0;
        grounded = true;
        blink = 1.2;
        camera = null; // jump the view back with him
      }
      blink = Math.max(0, blink - dt);

      // Step exactly as far as the body travels, so the feet never skate.
      const stride = mix(mix(GAIT.walk.stride, GAIT.crouch.stride, crouch), GAIT.run.stride, run);
      const stance = mix(mix(GAIT.walk.stance, GAIT.crouch.stance, crouch), GAIT.run.stance, run);
      // stepping backwards, the legs run their cycle the other way
      if (grounded) cycle = (cycle + ((vx * dir < 0 ? -1 : 1) * Math.abs(vx) * dt) / ((stride / stance) * SCALE) + 1) % 1;

      walk = ease(walk, grounded ? Math.min(1, Math.abs(vx) / (speed * 0.7)) : 0, 14, dt);
      const down = warrior.dead || (trip?.kind === "fall" && trip.t < 1.15); // on the ground after a fall
      const dip = Math.max(crouching || down ? 1 : 0, spartan && warrior.pickup > 0 ? 0.8 : 0, executing ? stoop(warrior.action.t) : 0, impaling ? stoopOf(warrior.action.t) : 0, stroke ? braced(stroke, phase) : 0, windup ? 0.55 : 0, land * 0.6);
      crouch = ease(crouch, dip, windup ? 30 : 13, dt);
      air = ease(air, grounded ? 0 : 1, 12, dt);
      time += dt;

      // Feet and body glide between heights instead of snapping to them.
      if (grounded) {
        const target = footing({ x, y, dir, walk, crouch, cycle, run, spread: spartan ? STANCE : 0 });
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

      // Change clothes when he walks into a new environment.
      const here = biomeAt(x).name;
      if (here !== outfit) [outfit, changedAt] = [here, time];
      wind = ease(wind, Math.min(1, Math.abs(vx) / 130), 3, dt); // lifts his scarf

      if (spartan) {
        // Fresh copies, which the war may change.
        warrior = { ...warrior };
        war = { ...war, lite: fx.low, waves: [...war.waves], foes: war.foes.map((f) => ({ ...f })), marks: [...war.marks] };
        updateBattle(war, warrior, dt, { x, y: drawY, facing, viewWidth });
      }

      // The camera follows, showing a little more of what lies ahead.
      const target = x - viewWidth * (0.5 - 0.08 * facing);
      camera = camera === null ? x - viewWidth / 2 : ease(camera, target, 4, dt);

      const before = state;
      state = { x, camera, y, drawY, vy, vx, grounded, windup, land, walk, crouch, air, cycle, time, dir, facing, safe, blink, feet, slope, lift, outfit, changedAt, pace: wind, run, warrior, zoom, war, lite };
      if (spartan) [...spartanSounds(before, state), ...warSounds(before.war, war)].forEach((name) => sfx.play(name));
      if (spartan) {
        direct(fx, before, state, dt);
        updateFx(fx, dt);
      }
      // A slow device redraws every other frame: a steady 30 beats a stuttering 60.
      skip = halve && !skip;
      if (!skip) {
        state.lite = fx.low;
        if (spartan) paint();
        setMan(state);
      }
      frame = requestAnimationFrame(tick);
    };

    const portrait = matchMedia("(orientation: portrait) and (pointer: coarse)");
    const turned = () => {
      uprightRef.current = portrait.matches;
      setUpright(portrait.matches);
      clear();
    };
    turned();
    portrait.addEventListener("change", turned);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      portrait.removeEventListener("change", turned);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [keys]);

  // Each foot rests on the ground beneath it.
  const forward = Math.sign(man.facing || 1);
  const { pose: stance, height } = makePose(spartan ? { ...man, spread: STANCE } : man, {
    right: (man.feet.right - man.drawY) / SCALE,
    left: (man.feet.left - man.drawY) / SCALE,
  });

  const { pose, gear } = spartan ? spartanPose(stance, man) : { pose: stance };

  const view = viewOf(man.zoom ?? 1, width, GROUND);
  const camera = man.camera ?? man.x - view.width / 2;
  const x = man.x - camera; // where the man is on screen
  const pelvisY = GROUND + man.lift - man.drawY - (height + 6) * SCALE;
  const biome = biomeAt(man.x);
  useMusic(music && !paused && !upright, mod, biome.name);
  const worn = dress(man.outfit ?? biome.name, {
    pose,
    time: man.time,
    wind: man.pace,
    pop: Math.min(1, (man.time - man.changedAt) / 0.6),
    crouch: man.crouch,
  });
  let turn = forward * Math.max(0.85, Math.abs(man.facing)); // turning, without going paper thin
  // A spinning slash turns him right round.
  const spin = gear?.spin ?? 1;
  if (spin !== 1) turn *= (spin < 0 ? -1 : 1) * Math.max(0.55, Math.abs(spin));
  // The ground shakes under a slam.
  const impact = spartan ? man.warrior.impact : null;
  const slam = impact?.big && impact.t < 0.45 ? (1 - impact.t / 0.45) * 9 : 0;
  const shake = Math.max(slam, spartan ? man.war.quake * 16 : 0); // the Warlord shakes it too
  const visible = Math.floor(man.blink * 10) % 2 === 0; // flashes after a fall

  // Inside a trench, its walls hide whatever would stick out past them.
  const here = feature(Math.floor(man.x / SECTION));
  const hole = here?.gaps.find((g) => man.x >= here.centre + g.from && man.x <= here.centre + g.to);
  const rim = hole ? terrain(here.centre + hole.to + 1) : null;
  const inTrench = rim !== null && man.y < rim;

  const move = spartan && man.warrior.action?.name === "sword" ? man.warrior.action.move : null;
  const through = move ? man.warrior.action.t / SWORD[move].time : 0;
  const charging = move === "comet" && through > 0.16 && through < 0.66;
  // the wheel and the comet leave copies of him hanging in the air behind
  const echoes = charging || (move === "wheel" && through > 0.12 && through < 0.8) ? (man.lite ? [2, 1] : [4, 3, 2, 1]) : [];

  return (
    <>
    <div className="hud left">{mod === OVERALL ? biome.name : `${hero.title} · ${hero.hero}`}</div>
    <div className="hud right">
      <span>{Math.floor(man.time)} s</span>
      <button onClick={(e) => { togglePause(); e.currentTarget.blur(); }}>{paused ? "▶ Play" : "❚❚ Pause"}</button>
      <Settings actions={actions} onActions={setActions} music={music} onMusic={setMusic} sound={sound} onSound={spartan ? setSound : undefined} musicLevel={musicLevel} onMusicLevel={setMusicLevel} soundLevel={soundLevel} onSoundLevel={setSoundLevel} open={menu} onOpen={setMenu} onMenu={onMenu} />
    </div>
    {spartan && <PowerGauge warrior={man.warrior} kills={man.war.kills} level={man.war.level} />}
    {spartan && man.warrior.dead && (
      <div className="fallen">
        <h2>You have fallen</h2>
        <p>Level {man.war.level} · Enemies defeated: {man.war.kills}</p>
        <button autoFocus onClick={() => keys.add("Revive")}>Rise again</button>
      </div>
    )}
    {actions && <Pad keys={keys} warrior={spartan && man.warrior} />}
    {paused && <div className="paused">PAUSED</div>}
    <svg className="scene" style={shake ? { transform: `translate3d(${Math.sin(man.time * 95) * shake}px, ${Math.cos(man.time * 80) * shake}px, 0)` } : undefined} viewBox={`0 ${view.top} ${view.width} ${view.height}`} preserveAspectRatio="xMidYMax slice">
      <Background width={view.width} top={view.top} camera={camera} lift={man.lift} time={man.time} />
      {inTrench && (
        <clipPath id="trench">
          <rect x="0" y="-400" width={view.width} height={GROUND + man.lift - rim + 400} />
          <rect x={here.centre + hole.from - camera} y="0" width={hole.to - hole.from} height="900" />
        </clipPath>
      )}
      <g clipPath={inTrench ? "url(#trench)" : undefined}>
      {spartan && <BattleScene war={man.war} camera={camera} ground={GROUND + man.lift} time={man.time} />}
      {spartan && man.war.charge && <Phalanx charge={man.war.charge} camera={camera} ground={GROUND + man.lift} time={man.time} scale={SCALE} lite={man.lite} />}
      {echoes.map((n) => <use key={n} href="#hero" transform={`translate(${-forward * n * (charging ? 85 : 40)} 0)`} opacity={0.5 - n * 0.09} />)}
      {charging && <g transform={`translate(${x} ${pelvisY - 40}) scale(${forward} 1)`}><CometFlame time={man.time} /></g>}
      <g id="hero" transform={`translate(${x} ${pelvisY}) scale(${SCALE * turn} ${SCALE}) rotate(${gear?.roll ?? 0} 0 -30)`} opacity={visible ? 1 : 0.25}>
        {spartan ? (
          <Spartan pose={pose} gear={gear} time={man.time} wind={spin === 1 ? man.pace * (0.45 + 0.55 * man.run) : 1} facingLeft={turn < 0} />
        ) : (
          <StickMan pose={pose} worn={worn} look={look} />
        )}
      </g>
      </g>
      {spartan && <Stones camera={camera} width={view.width} ground={GROUND + man.lift} />}
      {spartan && <DroppedItems dropped={man.warrior.dropped} javelins={man.warrior.javelins} camera={camera} ground={GROUND + man.lift} time={man.time} />}
      {spartan && man.war.sky && <SkySword sky={man.war.sky} camera={camera} ground={GROUND + man.lift} />}
      {spartan && <ThrownJavelins flying={man.warrior.flying} camera={camera} ground={GROUND + man.lift} />}
      <Weather lite={man.lite} kind={biome.weather} width={view.width} top={view.top} time={man.time} camera={camera} />
    </svg>
    {spartan && <canvas ref={canvasRef} className="fx" aria-hidden="true" />}
    </>
  );
}
