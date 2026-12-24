import { renderArmy } from "./crowd";
import { duckMusic } from "./music";
import { voice } from "./voice";
import { gainFor, NORMAL } from "./volume";

// Sound effects, made by the browser as they are needed, so there are no recordings
// and no one else's copyright. It has its own audio engine, apart from the music.
let ctx = null;
let out = null;
let grain = null; // one second of noise, the raw material of swishes and thuds
let army = null; // the roar of the phalanx, made ready ahead of time
let volume = NORMAL;
const level = () => 0.8 * gainFor(volume);

function engine() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!ctx && Context) {
    ctx = new Context();
    out = ctx.createGain();
    out.gain.value = level();
    out.connect(ctx.destination);
    grain = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = grain.getChannelData(0);
    for (let i = 0, n = 7; i < data.length; i++) {
      n = (n * 16807) % 2147483647;
      data[i] = (n / 2147483647) * 2 - 1;
    }
    renderArmy().then((made) => (army = made));
  }
  return ctx;
}

// A burst of filtered noise whose pitch slides from `from` to `to`.
function air({ at = 0, length, from, to = from, level, q = 1, attack = 0.005, type = "bandpass" }) {
  const t = ctx.currentTime + at;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = grain;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(level, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(t, 0.37 * (length % 1)); // start somewhere different in the noise
  source.stop(t + length);
}

// A struck or voiced tone that dies away.
function tone({ at = 0, length, from, to = from, level, type = "sine" }) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(level, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + length);
}

// The ring of struck bronze or steel: tones that do not agree with each other.
const ring = (base, level, length, at = 0) =>
  [1, 1.51, 2.27, 3.4].forEach((times, n) => tone({ at, length: length / (1 + n * 0.3), from: base * times, level: level / (1 + n), type: "triangle" }));

// A short shout of effort from deep in the chest.
const grunt = (pitch, level, at = 0) => {
  tone({ at, length: 0.16, from: pitch, to: pitch * 0.7, level, type: "sawtooth" });
  air({ at, length: 0.14, from: 700, to: 500, level: level * 0.9, q: 4 });
};

// A man's voice: a buzzing throat shaped by the mouth, sliding down in pitch.
const cry = (from, to, length, level, at = 0) => {
  tone({ at, length, from, to, level, type: "sawtooth" });
  tone({ at, length: length * 0.9, from: from * 2.01, to: to * 2.01, level: level * 0.4, type: "square" });
  air({ at, length, from: 900, to: 450, level: level * 1.6, q: 5, attack: 0.03 });
};

// The rumble in a great man's chest, under his spoken words.
const growl = (length) => {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const rasp = ctx.createOscillator();
  const depth = ctx.createGain();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  [osc.type, osc.frequency.value, rasp.frequency.value, depth.gain.value] = ["sawtooth", 52, 27, 0.07];
  [filter.type, filter.frequency.value] = ["lowpass", 420];
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(0.13, t + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  rasp.connect(depth).connect(gain.gain);
  osc.connect(filter).connect(gain).connect(out);
  for (const node of [osc, rasp]) {
    node.start(t);
    node.stop(t + length);
  }
};

export const SOUNDS = {
  armyCry: () => {
    if (!army) return;
    const source = ctx.createBufferSource();
    source.buffer = army;
    source.connect(out);
    source.start();
  },
  step: () => { tone({ length: 0.09, from: 105, to: 55, level: 0.16 }); air({ length: 0.07, from: 1400, to: 700, level: 0.07 }); },
  runStep: () => { tone({ length: 0.11, from: 130, to: 50, level: 0.3 }); air({ length: 0.1, from: 2000, to: 800, level: 0.13 }); ring(1900, 0.012, 0.08); },
  swing: () => { air({ length: 0.26, from: 500, to: 3800, level: 0.55, q: 2.5, attack: 0.09 }); ring(2600, 0.025, 0.3, 0.05); grunt(150, 0.07); },
  thrust: () => { air({ length: 0.17, from: 1200, to: 4200, level: 0.5, q: 3, attack: 0.05 }); ring(3100, 0.02, 0.2); grunt(170, 0.06); },
  draw: () => { air({ length: 0.22, from: 3000, to: 6500, level: 0.16, q: 6, attack: 0.08 }); ring(3400, 0.018, 0.25, 0.08); },
  throw: () => { grunt(135, 0.13); air({ length: 0.45, from: 2600, to: 450, level: 0.5, q: 1.8, attack: 0.04 }); },
  hit: () => { tone({ length: 0.16, from: 210, to: 70, level: 0.35 }); air({ length: 0.08, from: 2500, to: 600, level: 0.3 }); tone({ at: 0.04, length: 0.3, from: 320, to: 260, level: 0.07, type: "triangle" }); },
  jump: () => { grunt(165, 0.09); air({ length: 0.2, from: 400, to: 1500, level: 0.2, attack: 0.06 }); ring(1500, 0.02, 0.15); },
  land: () => { tone({ length: 0.2, from: 120, to: 40, level: 0.45 }); air({ length: 0.16, from: 1200, to: 300, level: 0.25, type: "lowpass" }); ring(1250, 0.035, 0.22, 0.02); },
  trip: () => { tone({ length: 0.1, from: 180, to: 70, level: 0.3 }); grunt(190, 0.1, 0.03); air({ length: 0.2, from: 900, to: 300, level: 0.2 }); },
  fall: () => { grunt(150, 0.14); tone({ at: 0.18, length: 0.25, from: 120, to: 38, level: 0.5 }); air({ at: 0.18, length: 0.2, from: 1000, to: 250, level: 0.3, type: "lowpass" }); ring(900, 0.05, 0.25, 0.2); },
  // bronze helm: a bright clank; shield: a deep gong; sword: thin steel; javelins: wood
  helmetDrop: () => { ring(930, 0.09, 0.3); air({ length: 0.05, from: 3000, to: 1500, level: 0.12 }); },
  shieldDrop: () => { ring(330, 0.13, 0.55); tone({ length: 0.15, from: 130, to: 70, level: 0.25 }); air({ length: 0.07, from: 2000, to: 800, level: 0.15 }); },
  swordDrop: () => { ring(2100, 0.05, 0.35); air({ length: 0.04, from: 5000, to: 3000, level: 0.08 }); },
  caseDrop: () => { [0, 0.05, 0.11].forEach((at, n) => tone({ at, length: 0.07, from: 420 + n * 90, to: 250, level: 0.16, type: "triangle" })); air({ length: 0.12, from: 1500, to: 600, level: 0.12 }); },
  regain: () => { ring(880, 0.05, 0.35); ring(1320, 0.035, 0.4, 0.09); },
  spin: () => { air({ length: 0.3, from: 600, to: 3400, level: 0.5, q: 2.5, attack: 0.1 }); air({ at: 0.22, length: 0.3, from: 3400, to: 700, level: 0.45, q: 2.5, attack: 0.06 }); ring(2500, 0.02, 0.35, 0.1); grunt(155, 0.08); },
  lunge: () => { grunt(140, 0.13); air({ length: 0.34, from: 800, to: 4500, level: 0.55, q: 2.2, attack: 0.08 }); ring(2900, 0.025, 0.25, 0.1); },
  tap: () => { ring(430, 0.14, 0.3); ring(2200, 0.03, 0.15); air({ length: 0.05, from: 3000, to: 1400, level: 0.2 }); },
  // a long "HA-OOH" from several voices a little apart
  warcry: () => {
    [112, 147, 168, 224].forEach((pitch, n) => tone({ at: n * 0.015, length: 0.75, from: pitch * 1.12, to: pitch * 0.82, level: 0.075, type: "sawtooth" }));
    air({ length: 0.3, from: 1100, to: 800, level: 0.25, q: 5, attack: 0.04 });
    air({ at: 0.22, length: 0.55, from: 650, to: 420, level: 0.28, q: 5, attack: 0.08 });
  },
  slam: () => {
    tone({ length: 0.8, from: 110, to: 28, level: 0.7 });
    air({ length: 0.5, from: 1800, to: 120, level: 0.6, type: "lowpass" });
    ring(700, 0.08, 0.6);
    [0.12, 0.2, 0.31, 0.45].forEach((at) => air({ at, length: 0.1, from: 2200, to: 500, level: 0.16 })); // falling grit
  },
  clang: () => { ring(610, 0.2, 0.5); ring(1800, 0.06, 0.25); air({ length: 0.08, from: 3500, to: 1200, level: 0.3 }); tone({ length: 0.14, from: 150, to: 70, level: 0.3 }); },
  ouch: () => { grunt(130, 0.17); tone({ length: 0.14, from: 190, to: 60, level: 0.35 }); },
  // His own death: a long falling cry, the body hitting the earth, then a slow war horn.
  death: () => {
    cry(330, 110, 0.85, 0.3);
    tone({ at: 0.6, length: 0.45, from: 130, to: 35, level: 0.8 });
    air({ at: 0.6, length: 0.35, from: 1400, to: 200, level: 0.55, type: "lowpass" });
    ring(196, 0.22, 1.6, 0.8);
    [146.8, 138.6, 110].forEach((pitch, n) => tone({ at: 0.9 + n * 0.45, length: n === 2 ? 1.4 : 0.55, from: pitch, to: pitch * 0.97, level: 0.2, type: "sawtooth" }));
  },
  break: () => { ring(420, 0.2, 0.7); ring(1150, 0.1, 0.45, 0.04); air({ length: 0.3, from: 4000, to: 500, level: 0.45 }); [0.1, 0.17, 0.27].forEach((at) => ring(1600 + at * 3000, 0.05, 0.15, at)); },
  strikeHit: () => { tone({ length: 0.12, from: 240, to: 80, level: 0.35 }); air({ length: 0.09, from: 1800, to: 500, level: 0.3 }); grunt(210, 0.07, 0.03); },
  enemySwing: () => { air({ length: 0.22, from: 400, to: 2400, level: 0.35, q: 2.5, attack: 0.07 }); grunt(108, 0.07); },
  // Three different death cries, so they do not all sound like one man.
  enemyDeath: () => {
    const pitch = [230, 290, 350][Math.floor(Math.random() * 3)];
    cry(pitch, pitch * 0.4, 0.5, 0.2, 0.03);
    tone({ length: 0.12, from: 240, to: 80, level: 0.4 });
    tone({ at: 0.6, length: 0.25, from: 120, to: 40, level: 0.55 });
    air({ at: 0.6, length: 0.22, from: 1100, to: 250, level: 0.35, type: "lowpass" });
  },
  behead: () => { air({ length: 0.12, from: 6000, to: 2500, level: 0.5, q: 2 }); ring(3200, 0.04, 0.2); air({ at: 0.08, length: 0.3, from: 900, to: 200, level: 0.55, type: "lowpass" }); },
  headshot: () => { tone({ length: 0.07, from: 900, to: 200, level: 0.45, type: "square" }); air({ length: 0.1, from: 3500, to: 700, level: 0.5 }); air({ at: 0.06, length: 0.2, from: 800, to: 200, level: 0.4, type: "lowpass" }); },
  levelUp: () => { [220, 294, 440].forEach((pitch, n) => tone({ at: n * 0.14, length: 0.45, from: pitch, level: 0.13, type: "sawtooth" })); },
  // the Warlord: a low horn as he comes, and a bellow before he crushes
  warnBlock: () => { tone({ length: 0.12, from: 330, level: 0.16, type: "square" }); },
  warnDodge: () => { [0, 0.11].forEach((at, n) => tone({ at, length: 0.1, from: n ? 990 : 660, level: 0.15, type: "square" })); },
  rumble: () => { air({ length: 1.3, from: 260, to: 90, level: 0.7, q: 1, attack: 0.05 }); tone({ length: 1.2, from: 70, to: 38, level: 0.4, type: "sawtooth" }); },
  warHorn: () => { [0, 0.55].forEach((at) => [73.4, 110, 146.8].forEach((pitch) => tone({ at, length: at ? 1.3 : 0.45, from: pitch, to: pitch * 0.98, level: 0.14, type: "sawtooth" }))); tone({ length: 0.5, from: 90, to: 35, level: 0.6 }); },
  roar: () => { cry(150, 85, 0.7, 0.22); cry(101, 60, 0.7, 0.18); },
  shield: () => { ring(520, 0.13, 0.5); air({ length: 0.07, from: 3000, to: 1200, level: 0.18 }); tone({ length: 0.12, from: 140, to: 80, level: 0.2 }); },
};

export const sfx = {
  on: true,
  setVolume(slider) {
    volume = slider;
    if (out) out.gain.value = level();
  },
  // Call from a tap or key press: browsers allow sound only after one.
  unlock() {
    voice.unlock();
    if (engine()?.state === "suspended" && !document.hidden) ctx.resume();
  },
  // name: one of SOUNDS, or "say:" and a line to be spoken.
  play(name) {
    if (!this.on || ctx?.state !== "running") return;
    if (!name.startsWith("say:")) return SOUNDS[name]();
    const words = name.slice(4);
    const length = 0.8 + words.length * 0.07;
    growl(length);
    duckMusic(length); // the music makes way for him
    voice.say(words, volume / NORMAL);
  },
  hush() {
    voice.hush();
  },
};
