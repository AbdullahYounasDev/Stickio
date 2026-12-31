// Makes the six newer songs in public/music: node scripts/soft-music.mjs "<path to chrome>"
// (needs ffmpeg). Each goes round with no join: what still sounds at the end is laid over the
// start, and the file carries half a second of itself before and after.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const PAD = 0.5; // (music.js knows it too)
const RATE = 44100;
const here = new URL(".", import.meta.url);
const read = (name) => readFileSync(new URL(name, here), "utf8").replace(/^import .*$/gm, "").replace(/^export /gm, "");
const chrome = process.argv[2] ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=9335", `--user-data-dir=${tmpdir()}/stickio-soft-${Date.now()}`, "about:blank"]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// runs in the browser: the whole song as raw sound, one turn of the loop
const PAGE = `
async function render(name) {
  const song = SOFT_SONGS[name], beat = 60 / song.bpm, rate = ${RATE}, tail = 8;
  const bars = song.parts.reduce((all, part) => all + part.chords.length, 0);
  const length = bars * 4 * beat, size = Math.round(length * rate), over = Math.round(tail * rate);

  const draw = async (paint) => {
    const ctx = new OfflineAudioContext(1, size + over, rate);
    seedAt = song.seed * 1000;
    const out = room(ctx, song.air ? 0.32 : 0.24);
    paint(ctx, out);
    return (await ctx.startRendering()).getChannelData(0);
  };

  const music = await draw((ctx, out) => {
    const mouth = choirMouth(ctx, out);
    let start = 0;
    for (const part of song.parts) {
      part.chords.forEach((chord, bar) => {
        const at = start + bar * 4 * beat, soft = part.quiet ? 0.7 : 1;
        chord.slice(1).forEach((note) => sing(ctx, mouth, at, note, 4 * beat, 0.12 * song.pad * soft, song.harp ? 1.4 : 0.5));
        if (song.harp === "rise") (part.quiet ? [0, 2] : [0, 1, 2, 3, 2]).forEach((i, k) => harp(ctx, out, at + k * beat * (part.quiet ? 2 : 0.5) + (k > 3 ? beat : 0), chord[i], k ? 0.075 * soft : 0.1 * soft, 3));
        if (song.harp === "roll") (part.quiet ? [0, 2] : [0, 2, 1, 3]).forEach((i, k) => harp(ctx, out, at + k * beat * (part.quiet ? 2 : 1), chord[i], k ? 0.065 * soft : 0.095 * soft, 3));
        if (song.harp === "sparse" && bar % 2) [1, 3].forEach((i, k) => harp(ctx, out, at + (1 + k * 1.5) * beat, chord[i] + 12, 0.045 * soft, 4));
        if (song.harp === "low") (part.quiet ? [0] : [0, 1, 2]).forEach((i, k) => harp(ctx, out, at + k * beat * (k > 1 ? 1.25 : 1), chord[i], k ? 0.075 : 0.11 * soft, 4));
        if (!song.harp) held(ctx, out, { at, note: chord[0], length: 4 * beat, level: 0.09 * soft, parts: [1, 0.5, 0.2], attack: 0.35, release: 0.6 });
        if (song.drums) [...(part.quiet ? "B..............." : song.drums[bar % 2])].forEach((hit, i) => {
          const when = at + i * beat / 4;
          if (hit === "B") softDrum(ctx, out, when, part.quiet ? 0.22 : 0.5, 55);
          if (hit === "b") softDrum(ctx, out, when, 0.28, 55);
          if (hit === "t") softDrum(ctx, out, when, 0.2, 90);
        });
      });
      let at = start;
      for (const [note, beats] of part.tune) {
        const long = beats * beat, soft = part.quiet ? 0.75 : 1;
        if (note) {
          if (song.lead === "harp") harp(ctx, out, at, note, 0.14 * soft, Math.max(2.4, long * 1.4));
          if (song.lead === "flute") flute(ctx, out, at, note, long, 0.13 * soft);
          if (song.lead === "voice") sing(ctx, mouth, at, note, long * 0.95, 0.5 * soft, 0.7);
          if (song.lead === "horn") horn(ctx, out, at, note, long, 0.12 * soft);
          if (part.double) sing(ctx, mouth, at, note - 12, long * 0.95, 0.14, 0.5); // sung along with, below
        }
        at += long;
      }
      start += part.chords.length * 4 * beat;
    }
  });
  const loop = music.slice(0, size);
  for (let i = 0; i < over; i++) loop[i] += music[size + i];

  // the wind or sea is one long noise: its end is faded across into its start
  if (song.air) {
    const air = await draw((ctx, out) => weather(ctx, out, length + tail, song.air));
    for (let i = 0; i < size; i++) {
      const t = Math.min(1, i / over) * Math.PI / 2;
      loop[i] += i < over ? air[i] * Math.sin(t) + air[size + i] * Math.cos(t) : air[i];
    }
  }
  const bytes = new Uint8Array(loop.buffer);
  let text = ""; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
}`;

const ffmpeg = (args, input) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { input, maxBuffer: 1 << 28 });
const loudness = (file) => Number([...ffmpeg(["-i", file, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]);
// the tops of the drums are bent gently, so no song goes higher than the older ones
const rounded = (v, knee = 0.4, most = 0.54) => (Math.abs(v) <= knee ? v : Math.sign(v) * (knee + (most - knee) * Math.tanh((Math.abs(v) - knee) / (most - knee))));

try {
  await sleep(2500);
  const page = (await (await fetch("http://127.0.0.1:9335/json")).json()).find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const run = (expression) => new Promise((resolve, reject) => {
    ws.onmessage = (e) => { const { result } = JSON.parse(e.data); result.exceptionDetails ? reject(new Error(result.exceptionDetails.exception.description)) : resolve(result.result.value); };
    ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
  });
  const code = `${read("soft-songs.js")}\n${read("soft-instruments.js")}\n${PAGE}\nglobalThis.render = render; globalThis.SOFT_SONGS = SOFT_SONGS;`;
  await run(`(0, eval)(${JSON.stringify(code)}); true`);
  for (const [name, lufs] of await run(`Object.entries(SOFT_SONGS).map(([n, s]) => [n, s.lufs])`)) {
    const raw = Buffer.from(await run(`render("${name}")`), "base64");
    const loop = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
    const pad = Math.round(PAD * RATE);
    const whole = new Float32Array(loop.length + 2 * pad);
    whole.set(loop.subarray(loop.length - pad));
    whole.set(loop, pad);
    whole.set(loop.subarray(0, pad), pad + loop.length);
    const file = fileURLToPath(new URL(`../public/music/${name}.mp3`, here));
    let gain = 1;
    for (let turn = 0; turn < 3; turn++) {
      const out = whole.map((v) => rounded(v * gain));
      ffmpeg(["-y", "-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-b:a", "80k", file], Buffer.from(out.buffer));
      gain *= 10 ** ((lufs - loudness(file)) / 20);
    }
    console.log("made", name, (loop.length / RATE).toFixed(3), "s");
  }
  ws.close();
} finally {
  browser.kill();
}
