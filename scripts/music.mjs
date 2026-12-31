// Makes the two older war songs in public/music: node scripts/music.mjs "<path to chrome>" (needs ffmpeg).
// The six newer ones are made by soft-music.mjs.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const here = new URL(".", import.meta.url);
const read = (name) => readFileSync(new URL(name, here), "utf8").replace(/^import .*$/gm, "").replace(/^export /gm, "");
const chrome = process.argv[2] ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=9334", `--user-data-dir=${tmpdir()}/stickio-music-${Date.now()}`, "about:blank"]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  await sleep(2500);
  const page = (await (await fetch("http://127.0.0.1:9334/json")).json()).find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.send = ws.send.bind(ws);
  const run = (expression) =>
    new Promise((resolve) => {
      ws.onmessage = (e) => resolve(JSON.parse(e.data).result.result.value);
      ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
  const code = `${read("songs.js")}\n${read("synth.js")}
  async function render(name) {
    const rate = 44100, length = 50;
    const ctx = new OfflineAudioContext(1, rate * length, rate);
    const out = soften(ctx, ctx.destination);
    const size = 60 / SONGS[name].bpm / 4;
    for (let n = 0; n * size < length - 1; n++) playStep(ctx, out, n, 0.05 + n * size, name);
    const data = (await ctx.startRendering()).getChannelData(0);
    const pcm = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) pcm[i] = Math.max(-1, Math.min(1, data[i])) * 32767;
    const bytes = new Uint8Array(pcm.buffer);
    let text = "";
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  }`;
  await run(`(0, eval)(${JSON.stringify(code)}); true`);
  for (const [song, file] of [["LAST_STAND", "last-stand"], ["VICTORY", "victory"]]) {
    const raw = `${tmpdir()}/${file}.raw`;
    writeFileSync(raw, Buffer.from(await run(`render("${song}")`), "base64"));
    const mp3 = new URL(`../public/music/${file}.mp3`, here).pathname.replace(/^\/(\w:)/, "$1");
    spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", raw, "-b:a", "80k", mp3], { stdio: "inherit" });
    rmSync(raw);
    console.log("made", file);
  }
  ws.close();
} finally {
  browser.kill();
}
