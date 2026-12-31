// The background music: the war songs in public/music, one fading into the next. They were
// composed for this game (scripts/music.mjs makes them), so there is nobody else's copyright.
import { musicGainFor, NORMAL } from "./volume";
import { veil } from "./hide";

const PLAYLIST = ["phalanx", "last-stand", "victory"];
const FADE = 5; // how long one song takes to give way to the next
const LEVEL = 0.7;

// The player: each song is started a little before the one playing ends.
let player = null;
let volume = NORMAL;
let knob = null; // the player's volume control, after everything else

export function setMusicVolume(slider) {
  volume = slider;
  knob?.gain.cancelScheduledValues(0); // drop any ducking still planned
  knob?.gain.setTargetAtTime(musicGainFor(slider), knob.context.currentTime, 0.03); // no clicks
}

function createPlayer() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return null;
  const ctx = new Context();
  knob = ctx.createGain();
  knob.gain.value = musicGainFor(volume);
  knob.connect(ctx.destination);

  let turn = 0;
  let ends = 0; // when the song now booked will finish
  let loading = false;

  const book = async () => {
    loading = true;
    try {
      const data = await (await fetch(`/music/${PLAYLIST[turn % PLAYLIST.length]}.mp3`)).arrayBuffer();
      const source = ctx.createBufferSource();
      const out = ctx.createGain();
      source.buffer = await ctx.decodeAudioData(data);
      source.connect(out).connect(knob);
      const at = Math.max(ends - FADE, ctx.currentTime + 0.05);
      ends = at + source.buffer.duration;
      out.gain.setValueAtTime(0, at);
      out.gain.linearRampToValueAtTime(LEVEL, at + (turn ? FADE : 2));
      out.gain.setValueAtTime(LEVEL, ends - FADE);
      out.gain.linearRampToValueAtTime(0, ends);
      source.start(at);
      turn++;
    } catch {
      // not there yet: tried again shortly
    }
    loading = false;
  };

  setInterval(() => {
    if (ctx.state === "running" && !loading && ends - ctx.currentTime < FADE + 6) book();
  }, 500);

  return {
    play: () => !veil.on && ctx.resume(),
    hold: () => ctx.suspend(),
  };
}

// Call from a tap or key press: browsers allow sound only after one.
export const music = () => (player ??= createPlayer());
// (without making a player that was never wanted)
export const hushMusic = () => player?.hold();
