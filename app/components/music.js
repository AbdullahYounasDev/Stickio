// The background music, made live by the browser: slow war drums, a low drone and a
// calm flute. It is composed here, so there is no recording and nobody else's copyright.

const BEAT = 60 / 66;

// Each age gets its own key: a root note (MIDI) and the steps of a scale.
const MINOR = [0, 3, 5, 7, 10], HIJAZ = [0, 1, 4, 5, 7, 8, 10], JAPAN = [0, 1, 5, 7, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10];
const KEYS = {
  SPARTA: [38, DORIAN], NINJA: [40, JAPAN], ARABIA: [38, HIJAZ], ZOMBIES: [35, [0, 1, 3, 6, 7]],
  VIKINGS: [36, MINOR], KNIGHTS: [41, DORIAN], SAMURAI: [38, JAPAN], PIRATES: [40, DORIAN],
};

const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const chance = (n) => {
  const v = Math.sin(n * 91.73 + 4.1) * 24634.6345;
  return v - Math.floor(v);
};

// A note that swells up and dies away.
function voice(ctx, out, { type, freq, at, length, level, attack, cutoff, detune = 0, vibrato = 0 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + attack);
  gain.gain.setValueAtTime(level, at + Math.max(attack, length * 0.6));
  gain.gain.linearRampToValueAtTime(0, at + length);
  if (vibrato) {
    const wobble = ctx.createOscillator();
    const depth = ctx.createGain();
    wobble.frequency.value = 5;
    depth.gain.value = freq * vibrato;
    wobble.connect(depth).connect(osc.frequency);
    wobble.start(at);
    wobble.stop(at + length);
  }
  let tail = osc.connect(gain);
  if (cutoff) {
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = cutoff;
    tail = tail.connect(filter);
  }
  tail.connect(out);
  osc.start(at);
  osc.stop(at + length);
}

function drum(ctx, out, at, level, low = 52) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(low * 2.2, at);
  osc.frequency.exponentialRampToValueAtTime(low, at + 0.16);
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + 0.9);
}

// Writes one beat of the piece, starting at time `at`.
export function playBeat(ctx, out, beat, at, age) {
  const [root, scale] = KEYS[age] ?? KEYS.SPARTA;
  const note = (step) => root + scale[step % scale.length] + 12 * Math.floor(step / scale.length);
  const inBar = beat % 4;
  const bar = Math.floor(beat / 4);

  // Drums: a heavy heartbeat, with a short roll to close every eight bars.
  if (inBar === 0) drum(ctx, out, at, 0.5);
  if (inBar === 2) drum(ctx, out, at, 0.22, 68);
  if (inBar === 3 && bar % 2) drum(ctx, out, at + BEAT / 2, 0.16, 68);
  if (inBar === 3 && bar % 8 === 7) for (let n = 0; n < 4; n++) drum(ctx, out, at + (n * BEAT) / 4, 0.1 + n * 0.05, 80);

  // Drone: the root and its fifth, changing every two bars.
  if (beat % 8 === 0) {
    const base = root + [0, 0, -2, 0, 5, 0, -5, -2][(bar / 2) % 8];
    for (const [pitch, detune] of [[base, -6], [base, 6], [base + 7, 0], [base + 12, 3]]) {
      voice(ctx, out, { type: "sawtooth", freq: hz(pitch), detune, at, length: BEAT * 9, level: 0.035, attack: 2.5, cutoff: 520 });
    }
  }

  // Flute: a gentle phrase, then room to breathe.
  if (bar % 4 < 3 && inBar % 2 === 0 && chance(beat) > 0.2) {
    const step = scale.length * 2 + Math.round(2 + 2 * Math.sin(beat * 0.37) + chance(beat + 7) * 2 - 1);
    const freq = hz(note(step));
    const length = BEAT * (chance(beat + 3) > 0.6 ? 3 : 1.9);
    voice(ctx, out, { type: "sine", freq, at, length, level: 0.11, attack: 0.18, vibrato: 0.006 });
    voice(ctx, out, { type: "triangle", freq: freq * 2, at, length, level: 0.012, attack: 0.25 });
  }

  // Now and then a distant war horn.
  if (beat % 64 === 48) {
    for (const [pitch, delay] of [[root + 12, 0], [root + 19, BEAT * 1.5]]) {
      voice(ctx, out, { type: "sawtooth", freq: hz(pitch), at: at + delay, length: BEAT * 2.5, level: 0.06, attack: 0.4, cutoff: 800 });
    }
  }
}

// The player: keeps a second of music written ahead of what is being heard.
export function createMusic() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return null;
  const ctx = new Context();
  const out = ctx.createGain();
  out.gain.value = 0.7;
  out.connect(ctx.destination);

  let beat = 0, next = 0, age = "SPARTA";
  const timer = setInterval(() => {
    if (ctx.state !== "running") return;
    next = Math.max(next, ctx.currentTime + 0.05);
    while (next < ctx.currentTime + 1) {
      playBeat(ctx, out, beat++, next, age);
      next += BEAT;
    }
  }, 200);

  return {
    setAge: (name) => { age = name; },
    play: () => ctx.resume(),
    hold: () => ctx.suspend(),
    close: () => { clearInterval(timer); ctx.close(); },
  };
}
