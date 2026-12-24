// An army shouting as it charges: many voices holding a long "AAAAH" over stamping feet.
// It is worked out once, ahead of time, and afterwards played like a recording, so that it
// costs next to nothing in the middle of a fight.
const LENGTH = 2.6;
const RATE = 22050;
const between = (a, b) => a + Math.random() * (b - a);

export async function renderArmy() {
  const Offline = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
  if (!Offline) return null;
  const ctx = new Offline(1, LENGTH * RATE, RATE);

  // the open mouth of "aah": two resonances every throat is heard through
  const mouth = ctx.createGain();
  for (const [freq, q, share] of [[760, 4, 1], [1180, 6, 0.7], [2600, 8, 0.25]]) {
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    [filter.type, filter.frequency.value, filter.Q.value, gain.gain.value] = ["bandpass", freq, q, share];
    mouth.connect(filter).connect(gain).connect(ctx.destination);
  }

  for (let i = 0; i < 26; i++) {
    const osc = ctx.createOscillator();
    const wobble = ctx.createOscillator();
    const depth = ctx.createGain();
    const gain = ctx.createGain();
    const pitch = between(95, 250);
    const start = between(0, 0.35), end = between(1.8, LENGTH - 0.05);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(pitch * 0.75, start);
    osc.frequency.linearRampToValueAtTime(pitch * between(1.05, 1.2), start + between(0.25, 0.5)); // it swells upward
    osc.frequency.linearRampToValueAtTime(pitch * 0.82, end);
    wobble.frequency.value = between(4, 9);
    depth.gain.value = pitch * 0.025;
    wobble.connect(depth).connect(osc.frequency);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(between(0.05, 0.09), start + 0.2);
    gain.gain.setValueAtTime(0.07, end - 0.5);
    gain.gain.linearRampToValueAtTime(0, end);
    osc.connect(gain).connect(mouth);
    for (const node of [osc, wobble]) {
      node.start(start);
      node.stop(end);
    }
  }

  // feet striking the earth together
  for (let at = 0.1; at < 2.2; at += 0.27) {
    const thump = ctx.createOscillator();
    const gain = ctx.createGain();
    thump.frequency.setValueAtTime(95, at);
    thump.frequency.exponentialRampToValueAtTime(38, at + 0.18);
    gain.gain.setValueAtTime(0.3, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    thump.connect(gain).connect(ctx.destination);
    thump.start(at);
    thump.stop(at + 0.22);
  }

  const sound = await ctx.startRendering();
  // bring its loudest moment to a known level
  const data = sound.getChannelData(0);
  const peak = data.reduce((most, v) => Math.max(most, Math.abs(v)), 0) || 1;
  for (let i = 0; i < data.length; i++) data[i] *= 0.9 / peak;
  return sound;
}
