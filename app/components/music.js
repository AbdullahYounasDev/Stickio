// The music: calm songs for resting and war songs for fighting, one fading into the next.
// All were composed for this game (the scripts folder makes them), so there is nobody
// else's copyright.
import { musicGainFor, NORMAL } from "./volume";
import { veil } from "./hide";

// loop: a song with this comes round to its start with no join, every so many seconds.
export const SONGS = {
  "morning-in-sparta": { kind: "calm", loop: (44 * 4 * 60) / 72 },
  "olive-trees": { kind: "calm", loop: (41 * 4 * 60) / 66 },
  "quiet-sea": { kind: "calm", loop: (33 * 4 * 60) / 56 },
  "night-camp": { kind: "calm", loop: (36 * 4 * 60) / 58 },
  "last-stand": { kind: "war" },
  victory: { kind: "war" },
  "march-of-the-shields": { kind: "war", loop: (59 * 4 * 60) / 92 },
  "before-the-warlord": { kind: "warlord", loop: (51 * 4 * 60) / 80 },
};
const PAD = 0.5; // a looping file carries this much of itself before and after the loop
const FIRST = "morning-in-sparta"; // the start screen's own
const LEVEL = 0.7;
const TO_WAR = 2.5, TO_CALM = 5.5, ONWARD = 4; // seconds a fade takes
const KEPT = "stickio-music"; // songs already heard, for playing with no connection (see sw.js)
const url = (name) => `/music/${name}.mp3`;

// What is asked for. It may be said before there is anything to play it.
let volume = NORMAL;
let mood = "calm";
let calmOnly = false;
let prefer = FIRST;
let switched = false; // the music tick box
let paused = false; // a menu is up over the journey
let player = null;
let knob = null; // the player's volume control, after everything else

// its own dice, so that choosing a song never changes what happens in a fight
let seed = (Date.now() % 2147483646) + 1;
const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function setMusicVolume(slider) {
  volume = slider;
  knob?.gain.cancelScheduledValues(0);
  knob?.gain.setTargetAtTime(musicGainFor(slider), knob.context.currentTime, 0.03); // no clicks
}

export const setMood = (next, { start = false } = {}) => {
  mood = next;
  if (start) prefer = FIRST;
  player?.tick();
};
export const setCalmOnly = (only) => {
  calmOnly = only;
  player?.tick();
};

function createPlayer() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return null;
  // (nothing in the songs is very high, and at this rate they take half the memory)
  let ctx;
  try { ctx = new Context({ sampleRate: 24000 }); } catch { ctx = new Context(); }
  knob = ctx.createGain();
  knob.gain.value = musicGainFor(volume);
  knob.connect(ctx.destination);

  let now = null; // the song playing
  let old = null; // and the one still fading away
  let wanted = null; // the name being fetched
  let quit = null; // stops that fetch
  const loaded = new Map(); // at most two songs: name -> { buffer, copy }
  const spots = {}; // where each stopped
  const last = {}; // the last of each kind
  const chosen = {}; // and the next of each
  const failed = new Map(); // name -> when to try again
  const stored = new Set(); // songs kept on this device

  if (window.caches) for (const name in SONGS) caches.match(url(name)).then((hit) => hit && stored.add(name)).catch(() => {});

  const length = (name) => SONGS[name].loop ?? loaded.get(name)?.buffer.duration ?? Infinity;
  const position = (voice, time) => (voice.offset + Math.max(0, time - voice.began)) % voice.length;
  const loudness = (voice, time) => (time >= voice.t1 ? voice.to : voice.from + (voice.to - voice.from) * Math.max(0, (time - voice.t0) / (voice.t1 - voice.t0)));
  const ramp = (voice, to, seconds) => {
    const time = ctx.currentTime, from = loudness(voice, time);
    voice.gain.gain.cancelScheduledValues(time);
    voice.gain.gain.setValueAtTime(from, time);
    voice.gain.gain.linearRampToValueAtTime(to, time + seconds);
    Object.assign(voice, { from, to, t0: time, t1: time + seconds });
  };
  const stop = (voice) => {
    spots[voice.name] = position(voice, ctx.currentTime);
    voice.source.stop();
    voice.gain.disconnect();
  };

  // with no connection, only what is kept here (or already in hand) can be had
  const can = (name) => loaded.has(name) || ((failed.get(name) ?? 0) < Date.now() && (navigator.onLine || stored.has(name)));
  const pool = (kind) => Object.keys(SONGS).filter((name) => SONGS[name].kind === kind && can(name));

  // the next song of a kind: never the one heard last, if there is another
  function choose(kind) {
    let names = pool(kind);
    if (!names.length && kind === "warlord") names = pool("war");
    if (!names.length) return null;
    if (kind === "calm" && prefer && names.includes(prefer) && last.calm !== prefer) return prefer;
    if (!names.includes(chosen[kind]) || (names.length > 1 && chosen[kind] === last[kind])) {
      const others = names.filter((name) => name !== last[kind]);
      const from = others.length ? others : names;
      chosen[kind] = from[Math.floor(dice() * from.length)];
    }
    return chosen[kind];
  }

  // songs no longer wanted leave the memory
  const forget = (...keep) => {
    for (const name of loaded.keys()) if (!keep.includes(name) && name !== now?.name && name !== old?.name) loaded.delete(name);
  };

  async function load(name) {
    if (wanted === name) return;
    quit?.abort();
    wanted = name;
    const mine = (quit = new AbortController());
    try {
      const got = await fetch(url(name), { signal: mine.signal });
      if (!got.ok) throw new Error(got.status);
      const data = await got.arrayBuffer();
      const copy = data.slice(0); // (decoding uses the data up)
      const buffer = await ctx.decodeAudioData(data);
      if (!mine.signal.aborted) loaded.set(name, { buffer, copy });
    } catch {
      if (!mine.signal.aborted) failed.set(name, Date.now() + 15000);
    }
    if (quit === mine) [wanted, quit] = [null, null];
    tick();
  }

  // a song that has been heard is kept on the device
  function keep(name) {
    const song = loaded.get(name);
    if (!song?.copy || !window.caches) return;
    const copy = song.copy;
    song.copy = null;
    caches.open(KEPT)
      .then((cache) => cache.put(url(name), new Response(copy, { headers: { "content-type": "audio/mpeg" } })))
      .then(() => stored.add(name))
      .catch(() => {});
  }

  function start(name, kind, seconds) {
    const { buffer } = loaded.get(name);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const loop = SONGS[name].loop;
    const whole = length(name);
    let offset = name === now?.name ? 0 : spots[name] ?? 0;
    if (offset > whole - 2 * ONWARD) offset = 0; // all but over: from the top
    quit?.abort(); // (a song still coming would be a third to hold)
    [wanted, quit] = [null, null];
    source.buffer = buffer;
    // round and round: an older song with no join of its own simply starts over, if nothing else is ready
    source.loop = true;
    if (loop) Object.assign(source, { loopStart: PAD, loopEnd: PAD + loop });
    gain.gain.value = 0;
    source.connect(gain).connect(knob);
    source.start(0, (loop ? PAD : 0) + offset);
    if (old) stop(old);
    old = now;
    now = { name, kind, source, gain, offset, length: whole, began: ctx.currentTime, from: 0, to: 0, t0: 0, t1: 0 };
    ramp(now, LEVEL, seconds);
    if (old) ramp(old, 0, seconds);
    last[SONGS[name].kind] = name;
    chosen[SONGS[name].kind] = null;
    if (name === prefer || kind !== "calm") prefer = null;
    keep(name);
  }

  function tick() {
    if (ctx.state !== "running") return;
    const time = ctx.currentTime;
    if (old && time >= old.t1) {
      stop(old);
      old = null;
    }
    const kind = calmOnly ? "calm" : mood;
    // a song near its end hands over to another of its kind (a looping one with no other goes round)
    const ending = now && !old && now.length - position(now, time) <= ONWARD && (!SONGS[now.name].loop || pool(now.kind).length > 1);
    if (now && now.kind === kind && !ending) {
      if (old) return;
      // meanwhile the song that will be needed next is made ready: of this kind, when the one
      // playing is coming to its end, and otherwise of the other
      const over = now.length - position(now, time) <= 30 && pool(kind).length > 1;
      const spare = choose(over ? kind : kind === "calm" ? (calmOnly ? "calm" : "war") : "calm");
      if (spare && spare !== now.name) {
        forget(spare);
        if (!loaded.has(spare)) load(spare);
      }
      return;
    }
    if (old) {
      // turned back half way through a fade: the one going comes up again
      if (old.kind === kind) {
        [now, old] = [old, now];
        ramp(now, LEVEL, kind === "calm" ? TO_CALM : TO_WAR);
        ramp(old, 0, kind === "calm" ? TO_CALM : TO_WAR);
      }
      return; // never a third song at once
    }
    // with nothing at all of this kind, what plays goes on; and if nothing does, anything will do
    const name = choose(kind) ?? (now && !ending ? null : choose("war") ?? choose("calm"));
    if (!name) return;
    if (!loaded.has(name) && name !== now?.name) {
      forget(name);
      load(name); // what plays goes on until it is here
      return;
    }
    start(name, kind, !now ? 2 : ending ? ONWARD : kind === "calm" ? (now.kind === "calm" ? ONWARD : TO_CALM) : TO_WAR);
  }

  setInterval(tick, 200);
  return {
    play: () => ctx.resume().then(tick),
    hold: () => ctx.suspend(),
    tick,
  };
}

// The music plays only when it is switched on and nothing is stopping it.
function apply() {
  if (switched && !paused && !veil.on && !document.hidden) player?.play();
  else player?.hold();
}
export const setMusicOn = (on) => {
  switched = on;
  // (switched on from a menu: the tap that did it already lets sound play)
  if (on && navigator.userActivation?.hasBeenActive) player ??= createPlayer();
  apply();
};
export const setMusicPaused = (value) => {
  paused = value;
  apply();
};
// Call from a tap or key press: browsers allow sound only after one. Nothing is fetched before.
export function wakeMusic() {
  if (switched) player ??= createPlayer();
  apply();
}
export const hushMusic = () => player?.hold();
