// The soft instruments of the newer songs (soft-songs.js). Every note starts gently, and no
// two are quite alike in time or strength.
let seedAt = 0;
const dice = () => { const v = Math.sin(++seedAt * 91.73 + 4.1) * 24634.6345; return v - Math.floor(v); };
const near = (v, share) => v * (1 - share + dice() * share * 2);
const late = (at) => Math.max(0, at + (dice() - 0.5) * 0.024);
const freq = (note) => 440 * 2 ** ((note - 69) / 12);

function noise(ctx, seconds, brown) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = dice() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    data[i] = brown ? last * 3.5 : white;
  }
  return buffer;
}

// A plucked string of the lyre: each overtone dies sooner than the one below it.
function harp(ctx, out, at, note, level, hold = 3) {
  const t = late(at), f = freq(note), v = near(level, 0.14);
  [[1, 1], [2, 0.42], [3, 0.18], [4, 0.08], [5, 0.035]].forEach(([times, share]) => {
    if (f * times > 4200) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = f * times * near(1, 0.0008);
    const life = hold / (1 + (times - 1) * 0.55);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(v * share, t + 0.016);
    gain.gain.setTargetAtTime(0, t + 0.016, life / 3.2);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + life * 2);
  });
}

// A held tone made of a few overtones, with a slow waver that comes in after it has started.
function held(ctx, out, { at, note, length, level, parts, attack, release, waver = 0, open }) {
  const t = late(at), f = freq(note) * near(1, 0.0012), v = near(level, 0.1);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(v, t + attack);
  gain.gain.setTargetAtTime(v * 0.82, t + attack, 0.4);
  gain.gain.setTargetAtTime(0, t + Math.max(attack + 0.05, length), release / 3);
  let into = gain;
  if (open) {
    const filter = ctx.createBiquadFilter();
    filter.Q.value = -3;
    filter.frequency.setValueAtTime(open[0], t);
    filter.frequency.linearRampToValueAtTime(open[1], t + attack * 2.5);
    filter.connect(gain);
    into = filter;
  }
  gain.connect(out);
  const end = t + length + release * 2;
  const wobble = ctx.createOscillator(), depth = ctx.createGain();
  wobble.frequency.value = near(4.8, 0.08);
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f * waver, t + Math.min(length, 0.9));
  wobble.connect(depth);
  wobble.start(t);
  wobble.stop(end);
  parts.forEach((share, i) => {
    if (!share || f * (i + 1) > 4200) return;
    const osc = ctx.createOscillator(), part = ctx.createGain();
    osc.frequency.value = f * (i + 1);
    part.gain.value = share;
    depth.connect(osc.frequency);
    osc.connect(part).connect(into);
    osc.start(t);
    osc.stop(end);
  });
}

function flute(ctx, out, at, note, length, level) {
  held(ctx, out, { at, note, length: length * 0.92, level, parts: [1, 0.16, 0.06, 0.015], attack: 0.14, release: 0.35, waver: 0.006 });
  // the breath in it
  const source = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = noise(ctx, length + 0.4);
  [band.type, band.frequency.value, band.Q.value] = ["bandpass", freq(note) * 2, 6];
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level * 0.22, at + 0.09);
  gain.gain.linearRampToValueAtTime(level * 0.1, at + 0.3);
  gain.gain.linearRampToValueAtTime(0, at + length);
  source.connect(band).connect(gain).connect(out);
  source.start(at);
}

const horn = (ctx, out, at, note, length, level) =>
  [-0.05, 0.05].forEach((off) => held(ctx, out, { at, note: note + off, length: length * 0.9, level: level / 2, parts: [1, 0.62, 0.4, 0.24, 0.14, 0.08, 0.04], attack: 0.09, release: 0.3, waver: 0.003, open: [350, 1500] }));

// A warm choir: several throats a little apart, heard through the shape of an open "ooh".
function choirMouth(ctx, out) {
  const mouth = ctx.createGain();
  for (const [f, q, share] of [[400, 1.6, 1], [800, 2.5, 0.45], [2300, 5, 0.05]]) {
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    [filter.type, filter.frequency.value, filter.Q.value, gain.gain.value] = ["bandpass", f, q, share];
    mouth.connect(filter).connect(gain).connect(out);
  }
  return mouth;
}
function sing(ctx, mouth, at, note, length, level, attack = 1.1) {
  [-0.09, 0.02, 0.1].forEach((off) => held(ctx, mouth, { at: at + dice() * 0.08, note: note + off, length, level: level / 3, parts: [1, 0.5, 0.33, 0.25, 0.18, 0.13, 0.09, 0.06], attack, release: 1.6, waver: 0.005 }));
}

// A great skin drum, struck with a padded beater.
function softDrum(ctx, out, at, level, low) {
  const t = late(at), v = near(level, 0.12);
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.frequency.setValueAtTime(low * 1.8, t);
  osc.frequency.exponentialRampToValueAtTime(low, t + 0.12);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(v, t + 0.014);
  gain.gain.setTargetAtTime(0, t + 0.02, 0.2);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 1.4);
  const source = ctx.createBufferSource(), skin = ctx.createBiquadFilter(), slap = ctx.createGain();
  source.buffer = noise(ctx, 0.2);
  skin.frequency.value = 420;
  slap.gain.setValueAtTime(0, t);
  slap.gain.linearRampToValueAtTime(v * 0.45, t + 0.012);
  slap.gain.setTargetAtTime(0, t + 0.02, 0.045);
  source.connect(skin).connect(slap).connect(out);
  source.start(t);
}

// Wind over the hills, or the sea far off: soft noise that rises and falls.
function weather(ctx, out, seconds, kind) {
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = noise(ctx, seconds, true);
  filter.Q.value = -3;
  const every = kind === "sea" ? 8 : 6;
  const [low, high] = kind === "sea" ? [0.035, 0.17] : [0.02, 0.055];
  filter.frequency.setValueAtTime(350, 0);
  gain.gain.setValueAtTime(low, 0);
  for (let at = 0; at < seconds; at += near(every, 0.18)) {
    gain.gain.setTargetAtTime(high, at, every / 6);
    gain.gain.setTargetAtTime(low, at + every * 0.45, every / 5);
    filter.frequency.setTargetAtTime(kind === "sea" ? 900 : 620, at, every / 6);
    filter.frequency.setTargetAtTime(300, at + every * 0.45, every / 5);
  }
  source.connect(filter).connect(gain).connect(out);
  source.start(0);
}

// The echo of a stone hall, and nothing above the soft range of the ear.
function room(ctx, wet) {
  const into = ctx.createGain(), echo = ctx.createConvolver(), level = ctx.createGain(), dry = ctx.createGain();
  const tail = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2.4), ctx.sampleRate);
  const data = tail.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last += (dice() * 2 - 1 - last) * 0.35;
    data[i] = i < ctx.sampleRate * 0.02 ? 0 : last * (1 - i / data.length) ** 3;
  }
  echo.buffer = tail;
  level.gain.value = wet;
  let end = ctx.destination;
  for (let i = 0; i < 2; i++) {
    const top = ctx.createBiquadFilter();
    [top.frequency.value, top.Q.value] = [3800, -3];
    top.connect(end);
    end = top;
  }
  const floor = ctx.createBiquadFilter();
  [floor.type, floor.frequency.value] = ["highpass", 38];
  floor.connect(end);
  into.connect(dry).connect(floor);
  into.connect(echo).connect(level).connect(floor);
  return into;
}
