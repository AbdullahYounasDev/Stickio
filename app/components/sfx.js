import { renderArmy } from "./crowd";
import { gainFor, NORMAL } from "./volume";
import { veil } from "./hide";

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
    load();
  }
  return ctx;
}

// The cries, recorded once by scripts/voices.py and kept in public/sounds.
const CRIES = ["fear1", "fear2", "victory", "die1", "die2", "die3", "fallen", "warlord-roar", "warlord-groan", "warlord-die"];
const samples = new Map();
let throats = []; // when each cry now sounding will end

function load() {
  for (const name of CRIES) {
    fetch(`/sounds/${name}.mp3`)
      .then((got) => got.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => samples.set(name, buffer))
      .catch(() => {});
  }
}

// Never a din: two voices at the most, unless it must be heard.
function shout(names, loudness, { at = 0, must = false } = {}) {
  const buffer = samples.get(names[Math.floor(Math.random() * names.length)]);
  throats = throats.filter((end) => end > ctx.currentTime);
  if (!buffer || (!must && throats.length >= 2)) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = 0.95 + Math.random() * 0.1; // never twice quite the same
  gain.gain.value = loudness;
  source.connect(gain).connect(out);
  source.start(ctx.currentTime + at);
  throats.push(ctx.currentTime + at + buffer.duration);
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

const pin = (pitch) => {
  tone({ length: 0.1, from: pitch, to: pitch * 0.45, level: 0.3, type: "square" });
  tone({ length: 0.24, from: 150, to: 45, level: 0.55 });
  ring(pitch * 2, 0.05, 0.25);
};

const SOUNDS = {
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
  // The spear: a short whistle of the shaft, a heavier one, and a long drive with a shout.
  spearJab: () => { air({ length: 0.14, from: 1800, to: 5200, level: 0.42, q: 5, attack: 0.04 }); tone({ length: 0.08, from: 300, to: 190, level: 0.14, type: "triangle" }); grunt(165, 0.05); },
  spearDrive: () => { air({ length: 0.2, from: 900, to: 4400, level: 0.45, q: 4, attack: 0.07 }); tone({ length: 0.12, from: 240, to: 140, level: 0.18, type: "triangle" }); grunt(140, 0.09); },
  spearLunge: () => { grunt(122, 0.17); air({ length: 0.3, from: 700, to: 5200, level: 0.55, q: 3.5, attack: 0.1 }); tone({ length: 0.2, from: 200, to: 90, level: 0.25, type: "triangle" }); ring(2700, 0.02, 0.2, 0.12); },
  // a strong one: a deep boom under a crack, and the low ring of the shaft
  spearHeavy: () => { tone({ length: 0.34, from: 120, to: 34, level: 0.75, type: "sine" }); tone({ length: 0.22, from: 190, to: 52, level: 0.35, type: "square" }); air({ length: 0.14, from: 2600, to: 200, level: 0.55, q: 1.2 }); ring(230, 0.05, 0.45, 0.04); },
  hammerSwing: () => { air({ length: 0.3, from: 300, to: 1500, level: 0.45, q: 2, attack: 0.12 }); grunt(108, 0.14); },
  hammerHeavy: () => { grunt(96, 0.22); air({ length: 0.4, from: 220, to: 1700, level: 0.5, q: 2, attack: 0.18 }); tone({ at: 0.3, length: 0.4, from: 92, to: 28, level: 0.75 }); air({ at: 0.3, length: 0.25, from: 1400, to: 160, level: 0.5, type: "lowpass" }); },
  hammerThrow: () => { [0, 0.09, 0.18, 0.27].forEach((at, i) => air({ at, length: 0.09, from: 500 + i * 140, to: 1500 + i * 200, level: 0.32 - i * 0.04, q: 3, attack: 0.03 })); grunt(130, 0.12); },
  hammerHit: () => { tone({ length: 0.22, from: 150, to: 40, level: 0.6 }); tone({ length: 0.1, from: 420, to: 130, level: 0.3, type: "square" }); ring(520, 0.09, 0.35); air({ length: 0.09, from: 2400, to: 500, level: 0.4 }); },
  hammerCatch: () => { ring(470, 0.24, 0.8); ring(1180, 0.1, 0.5, 0.01); ring(2230, 0.05, 0.3, 0.02); tone({ length: 0.18, from: 130, to: 52, level: 0.5 }); air({ length: 0.07, from: 4000, to: 1200, level: 0.35 }); },
  aegisSwing: () => { air({ length: 0.2, from: 900, to: 3400, level: 0.36, q: 3, attack: 0.07 }); ring(740, 0.03, 0.2, 0.08); grunt(150, 0.07); },
  aegisWhirl: () => { [0, 0.13].forEach((at) => air({ at, length: 0.16, from: 700, to: 3000, level: 0.34, q: 3, attack: 0.05 })); ring(620, 0.04, 0.4, 0.1); grunt(138, 0.1); },
  aegisThrow: () => { [0, 0.07, 0.14, 0.21].forEach((at, i) => air({ at, length: 0.07, from: 1500 + i * 250, to: 4200 + i * 300, level: 0.28 - i * 0.04, q: 6, attack: 0.02 })); ring(880, 0.05, 0.5, 0.02); },
  aegisCatch: () => { ring(660, 0.2, 0.9); ring(990, 0.1, 0.7, 0.01); tone({ length: 0.14, from: 160, to: 70, level: 0.35 }); air({ length: 0.06, from: 4500, to: 1500, level: 0.3 }); },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`ring${n}`, () => { const base = 560 * 1.122 ** (n - 1); ring(base, 0.2, 0.75); ring(base * 1.5, 0.1, 0.55, 0.01); ring(base * 2.76, 0.05, 0.35, 0.02); air({ length: 0.06, from: 3800, to: 1100, level: 0.3 }); tone({ length: 0.1, from: 180, to: 60, level: 0.35 }); }])),
  axeSwing: () => { air({ length: 0.24, from: 500, to: 2600, level: 0.42, q: 2.5, attack: 0.1 }); tone({ length: 0.16, from: 620, to: 1300, level: 0.06, type: "sawtooth" }); grunt(116, 0.11); },
  axeHeavy: () => { grunt(100, 0.2); air({ length: 0.36, from: 260, to: 2200, level: 0.5, q: 2, attack: 0.16 }); tone({ at: 0.28, length: 0.36, from: 100, to: 30, level: 0.7 }); tone({ at: 0.28, length: 0.18, from: 1500, to: 200, level: 0.12, type: "square" }); },
  axeHit: () => { tone({ length: 0.16, from: 180, to: 48, level: 0.5 }); tone({ length: 0.09, from: 2300, to: 300, level: 0.16, type: "square" }); air({ length: 0.12, from: 7500, to: 1400, level: 0.4 }); },
  zap: () => { tone({ length: 0.07, from: 2600, to: 160, level: 0.24, type: "square" }); air({ length: 0.2, from: 8000, to: 500, level: 0.5 }); tone({ at: 0.03, length: 0.45, from: 90, to: 30, level: 0.55 }); },
  thunder: () => { air({ length: 0.12, from: 7000, to: 900, level: 0.6 }); air({ at: 0.06, length: 1.5, from: 420, to: 60, level: 0.75, q: 0.8, type: "lowpass" }); tone({ at: 0.06, length: 1.2, from: 66, to: 26, level: 0.6 }); tone({ at: 0.3, length: 0.8, from: 52, to: 24, level: 0.35, type: "sawtooth" }); },
  coin: () => { ring(1900, 0.09, 0.07); ring(2550, 0.14, 0.06, 0.06); },
  spearHit: () => { tone({ length: 0.09, from: 520, to: 120, level: 0.4, type: "square" }); air({ length: 0.07, from: 4200, to: 900, level: 0.4 }); tone({ at: 0.05, length: 0.22, from: 210, to: 180, level: 0.1, type: "triangle" }); },
  // The twin blades: thin, quick whisks, one after another, and a bright double tick as they bite.
  twinCut: () => { air({ length: 0.07, from: 3200, to: 7800, level: 0.36, q: 7, attack: 0.02 }); air({ at: 0.07, length: 0.07, from: 3600, to: 8400, level: 0.32, q: 7, attack: 0.02 }); grunt(190, 0.04); },
  twinCross: () => { air({ length: 0.1, from: 2600, to: 8000, level: 0.4, q: 6, attack: 0.03 }); air({ at: 0.03, length: 0.1, from: 7800, to: 2800, level: 0.34, q: 6, attack: 0.03 }); ring(3900, 0.018, 0.14, 0.07); },
  twinFlurry: () => { for (let i = 0; i < 4; i++) air({ at: i * 0.065, length: 0.06, from: 3000 + i * 450, to: 8200, level: 0.3, q: 8, attack: 0.015 }); grunt(176, 0.08); },
  twinHit: () => { tone({ length: 0.04, from: 1500, to: 500, level: 0.22, type: "square" }); air({ length: 0.05, from: 7000, to: 2200, level: 0.32 }); ring(5100, 0.012, 0.09, 0.02); },
  // the great cross: two steels screaming past each other, over a deep blow
  twinCrash: () => { air({ length: 0.2, from: 8200, to: 1200, level: 0.55, q: 3 }); air({ at: 0.04, length: 0.2, from: 1200, to: 8200, level: 0.45, q: 3 }); tone({ length: 0.36, from: 130, to: 36, level: 0.7, type: "sine" }); ring(3100, 0.04, 0.3, 0.02); ring(4200, 0.025, 0.24, 0.05); },
  dodge: () => { air({ length: 0.16, from: 1400, to: 300, level: 0.4, q: 2, attack: 0.03 }); },
  // the shield raised at the last moment: a great clear bell over a deep blow
  shieldBreak: () => { ring(880, 0.2, 1.1); ring(1320, 0.13, 0.9, 0.02); ring(2640, 0.06, 0.6, 0.04); tone({ length: 0.3, from: 170, to: 46, level: 0.6, type: "sine" }); air({ length: 0.12, from: 6000, to: 1500, level: 0.35 }); },
  // Skewer Run: the crack of each man bowled over, higher every time
  pin2: () => pin(520), pin3: () => pin(700), pin4: () => pin(940),
  // the twin blades catch fire
  storm: () => { air({ length: 0.6, from: 400, to: 5200, level: 0.45, q: 1.4, attack: 0.12 }); ring(1480, 0.06, 0.6, 0.1); tone({ length: 0.45, from: 70, to: 150, level: 0.35, type: "sawtooth" }); },
  // a new weapon in his hand
  found: () => { ring(660, 0.09, 0.6); ring(990, 0.07, 0.7, 0.12); ring(1320, 0.06, 0.9, 0.26); tone({ length: 0.5, from: 110, to: 110, level: 0.2, type: "sawtooth" }); },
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
    shout(["fallen"], 0.5, { must: true });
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
    shout(["die1", "die2", "die3"], 0.34, { at: 0.03 });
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
  roar: () => shout(["warlord-roar"], 0.55, { must: true }),
  groan: () => shout(["warlord-groan"], 0.45),
  warlordDeath: () => { shout(["warlord-die"], 0.6, { must: true }); tone({ at: 0.8, length: 0.45, from: 120, to: 35, level: 0.6 }); },
  fear: () => shout(["fear1", "fear2"], 0.3),
  victory: () => shout(["victory"], 0.42, { at: 0.15, must: true }),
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
    if (!veil.on && engine()?.state === "suspended" && !document.hidden) ctx.resume();
  },
  // All of it stops where it is, and goes on again (see hide.js). Asked in order, so that
  // quick changes end as the last one says.
  hush() {
    ctx?.suspend();
  },
  wake() {
    if (!document.hidden) ctx?.resume();
  },
  // name: one of SOUNDS.
  play(name) {
    if (this.on && !veil.on && ctx?.state === "running") SOUNDS[name]();
  },
};
