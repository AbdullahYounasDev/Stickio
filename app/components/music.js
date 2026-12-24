// The background music, made live by the browser. Each age has its own song (songs.js).
// The Overall journey has its own war march with a horn, which changes key with the age. It is composed here, so there is no recording and nobody else's copyright.
import { PLAYLISTS, SONGS } from "./songs";
import { gainFor, NORMAL } from "./volume";

const BEAT = 60 / 84;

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

// A short, low stroke of the strings: repeated, it drives the march.
function march(ctx, out, at, note, level) {
  voice(ctx, out, { type: "sawtooth", freq: hz(note), at, length: 0.2, level, attack: 0.01, cutoff: 420 });
}

// Writes one beat of the piece, starting at time `at`.
export function playBeat(ctx, out, beat, at, age) {
  const [root, scale] = KEYS[age] ?? KEYS.SPARTA;
  const note = (step) => root + scale[step % scale.length] + 12 * Math.floor(step / scale.length);
  const inBar = beat % 4;
  const bar = Math.floor(beat / 4);

  // War drums: a marching beat, with a roll to close every four bars.
  drum(ctx, out, at, inBar === 0 ? 0.5 : 0.24, inBar % 2 ? 72 : 52);
  if (inBar % 2) noiseBurst(ctx, out, at, { level: 0.1, length: 0.14, freq: 1600 });
  if (inBar === 3) drum(ctx, out, at + BEAT / 2, 0.18, 72);
  if (inBar === 3 && bar % 4 === 3) for (let n = 0; n < 4; n++) drum(ctx, out, at + (n * BEAT) / 4, 0.14 + n * 0.05, 80);
  for (const half of [0, 1]) march(ctx, out, at + (half * BEAT) / 2, root, half ? 0.07 : 0.1);

  // Drone: the root and its fifth, changing every two bars.
  if (beat % 8 === 0) {
    const base = root + [0, 0, -2, 0, 5, 0, -5, -2][(bar / 2) % 8];
    for (const [pitch, detune] of [[base, -6], [base, 6], [base + 7, 0], [base + 12, 3]]) {
      voice(ctx, out, { type: "sawtooth", freq: hz(pitch), detune, at, length: BEAT * 9, level: 0.035, attack: 2.5, cutoff: 520 });
    }
  }

  // Horn: a bold phrase, then a bar of drums alone.
  if (bar % 4 < 3 && inBar % 2 === 0 && chance(beat) > 0.2) {
    const step = scale.length + Math.round(2 + 2 * Math.sin(beat * 0.37) + chance(beat + 7) * 2 - 1);
    const length = BEAT * (chance(beat + 3) > 0.6 ? 3 : 1.9);
    VOICES.horn(ctx, out, { freq: hz(note(step)), at, length });
  }

  // Now and then a distant war horn.
  if (beat % 64 === 48) {
    for (const [pitch, delay] of [[root + 12, 0], [root + 19, BEAT * 1.5]]) {
      voice(ctx, out, { type: "sawtooth", freq: hz(pitch), at: at + delay, length: BEAT * 2.5, level: 0.06, attack: 0.4, cutoff: 800 });
    }
  }
}

function noiseBurst(ctx, out, at, { level, length, freq }) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (chance(i % 4999) * 2 - 1) * (1 - i / data.length) ** 2;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = freq;
  gain.gain.value = level;
  source.connect(filter).connect(gain).connect(out);
  source.start(at);
}

const HITS = {
  B: (ctx, out, at) => drum(ctx, out, at, 0.42),
  T: (ctx, out, at) => drum(ctx, out, at, 0.2, 80),
  S: (ctx, out, at) => noiseBurst(ctx, out, at, { level: 0.2, length: 0.16, freq: 1900 }),
  K: (ctx, out, at) => voice(ctx, out, { type: "triangle", freq: 880, at, length: 0.07, level: 0.09, attack: 0.002 }),
  H: (ctx, out, at) => noiseBurst(ctx, out, at, { level: 0.09, length: 0.07, freq: 6500 }),
};

// Plucked strings die away from the start; blown and sung notes are held.
function pluck(ctx, out, { type, freq, at, length, level, cutoff }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = type;
  osc.frequency.value = freq;
  filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(filter).connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length);
}

const VOICES = {
  horn: (ctx, out, n) => {
    [-5, 5].forEach((detune) => voice(ctx, out, { ...n, type: "sawtooth", detune, level: 0.05, attack: 0.05, cutoff: 1000 }));
    voice(ctx, out, { ...n, type: "sawtooth", freq: n.freq / 2, level: 0.04, attack: 0.05, cutoff: 600 }); // an octave below, for weight
  },
  reed: (ctx, out, n) => voice(ctx, out, { ...n, type: "sawtooth", level: 0.075, attack: 0.04, cutoff: 1300, vibrato: 0.012 }),
  choir: (ctx, out, n) => [-9, 0, 9].forEach((detune) => voice(ctx, out, { ...n, type: "sawtooth", detune, level: 0.04, attack: 0.25, cutoff: 750, vibrato: 0.006 })),
  squeeze: (ctx, out, n) => [-7, 7].forEach((detune) => voice(ctx, out, { ...n, type: "square", detune, level: 0.032, attack: 0.03, cutoff: 1100 })),
  pluck: (ctx, out, n) => pluck(ctx, out, { ...n, type: "triangle", level: 0.18, length: n.length + 0.5, cutoff: 2200 }),
  koto: (ctx, out, n) => pluck(ctx, out, { ...n, type: "sawtooth", level: 0.11, length: n.length + 0.9, cutoff: 1500 }),
  lute: (ctx, out, n) => {
    pluck(ctx, out, { ...n, type: "triangle", level: 0.16, length: n.length + 0.4, cutoff: 2600 });
    pluck(ctx, out, { ...n, type: "square", level: 0.025, length: n.length + 0.2, cutoff: 1500 });
  },
  bell: (ctx, out, n) => [[1, 0.12], [2.7, 0.015]].forEach(([times, level]) => pluck(ctx, out, { ...n, freq: n.freq * times, type: "sine", level, length: n.length + 1.2, cutoff: 8000 })),
};

const parsed = Object.fromEntries(Object.entries(SONGS).map(([name, song]) => [name, song.lead.join(" ").split(" ")]));
const scaleNote = (song, step) => song.root + song.scale[step % song.scale.length] + 12 * Math.floor(step / song.scale.length);

// Writes one short step (a quarter of a beat) of an age's song.
export function playStep(ctx, out, step, at, age) {
  const song = SONGS[age];
  const size = 60 / song.bpm / 4;
  const bar = song.drums[0].length;
  const inBar = step % bar;
  const barNo = Math.floor(step / bar);

  HITS[song.drums[barNo % song.drums.length][inBar]]?.(ctx, out, at);

  // A low drone under each pair of bars.
  if (step % (bar * 2) === 0) {
    const base = song.root - 12 + song.bass[(barNo / 2) % song.bass.length];
    for (const [pitch, detune] of [[base, -6], [base + 7, 6]]) {
      voice(ctx, out, { type: "sawtooth", freq: hz(pitch), detune, at, length: size * bar * 2 + 1, level: 0.03, attack: 1, cutoff: 430 });
    }
  }

  if (inBar % 2 === 0) march(ctx, out, at, song.root - 12 + song.bass[(Math.floor(barNo / 2)) % song.bass.length], inBar % 8 === 0 ? 0.1 : 0.06);

  // The tune, then two bars with only drums and drone, so it can breathe.
  const tune = parsed[age];
  const i = step % (tune.length + bar * 2);
  if (i < tune.length && tune[i] !== "." && tune[i] !== "-") {
    let held = 1;
    while (tune[i + held] === ".") held++;
    VOICES[song.voice](ctx, out, { freq: hz(scaleNote(song, Number(tune[i]))), at, length: size * held + 0.08 });
  }
}

// Everything passes through here: loud peaks are evened out and the harsh top is trimmed.
export function soften(ctx, to) {
  const top = ctx.createBiquadFilter();
  const squeeze = ctx.createDynamicsCompressor();
  top.frequency.value = 3200;
  squeeze.threshold.value = -16;
  squeeze.ratio.value = 4;
  top.connect(squeeze).connect(to);
  return top;
}

const TRACK = 50; // seconds each song of a playlist lasts
const FADE = 5; // and how long one takes to give way to the next

// The player: keeps a second of music written ahead of what is being heard.
let player = null;
let volume = NORMAL;
let knob = null; // the player's volume control, after everything else

export function setMusicVolume(slider) {
  volume = slider;
  knob?.gain.cancelScheduledValues(0); // drop any ducking still planned
  knob?.gain.setTargetAtTime(gainFor(slider), knob.context.currentTime, 0.03); // no clicks
}

function createPlayer() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return null;
  const ctx = new Context();
  knob = ctx.createGain();
  knob.gain.value = gainFor(volume);
  knob.connect(ctx.destination);
  const master = soften(ctx, knob);
  let tracks = [], name, age = "SPARTA";

  // Each song has its own volume control, so two can overlap as one fades into the next.
  const track = (song, turn, at) => {
    const out = ctx.createGain();
    const list = PLAYLISTS[song];
    out.connect(master);
    out.gain.setValueAtTime(0, at);
    out.gain.linearRampToValueAtTime(0.7, at + (list && turn ? FADE : 2));
    if (list) {
      out.gain.setValueAtTime(0.7, at + TRACK - FADE);
      out.gain.linearRampToValueAtTime(0, at + TRACK);
    }
    return { out, turn, piece: list ? list[turn % list.length] : song, count: 0, next: at, end: list ? at + TRACK : Infinity, followed: false };
  };

  const change = (song) => {
    tracks.forEach((t) => t.out.disconnect()); // the last one stops at once
    name = song;
    tracks = [track(song, 0, ctx.currentTime + 0.05)];
  };
  change("OVERALL");

  setInterval(() => {
    if (ctx.state !== "running") return;
    const horizon = ctx.currentTime + 1;
    for (const t of [...tracks]) {
      t.next = Math.max(t.next, ctx.currentTime + 0.05);
      while (t.next < horizon && t.next < t.end) {
        if (SONGS[t.piece]) {
          playStep(ctx, t.out, t.count++, t.next, t.piece);
          t.next += 60 / SONGS[t.piece].bpm / 4;
        } else {
          playBeat(ctx, t.out, t.count++, t.next, age);
          t.next += BEAT;
        }
      }
      if (!t.followed && t.end - FADE < horizon) {
        t.followed = true;
        tracks.push(track(name, t.turn + 1, Math.max(t.end - FADE, ctx.currentTime + 0.05)));
      }
    }
    // Drop a song once its last notes have faded.
    tracks = tracks.filter((t) => ctx.currentTime < t.end + 2);
  }, 200);

  return {
    set: (song, current) => {
      age = current;
      if (song !== name) change(song);
    },
    play: () => ctx.resume(),
    hold: () => ctx.suspend(),
    // falls back for a while, so that something else can be heard
    duck: (seconds) => {
      const t = ctx.currentTime;
      knob.gain.cancelScheduledValues(t);
      knob.gain.setTargetAtTime(gainFor(volume) * 0.35, t, 0.08);
      knob.gain.setTargetAtTime(gainFor(volume), t + seconds, 0.35);
    },
  };
}

// Call from a tap or key press: browsers allow sound only after one.
export const music = () => (player ??= createPlayer());
export const duckMusic = (seconds) => player?.duck(seconds);
