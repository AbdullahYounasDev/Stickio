"""Speaks the story's lines (app/components/story/lines.json) into public/voice.

Uses Kokoro, a free voice model (Apache 2.0) that runs on this computer. Needs kokoro-onnx,
numpy and ffmpeg. Point KOKORO at the folder holding kokoro-v1.0.onnx and voices-v1.0.bin:
  KOKORO=path/to/kokoro python scripts/story_voices.py
How long each line lasts is written back into lines.json."""
import json, os, subprocess, wave
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(__file__), "..")
LINES = os.path.join(ROOT, "app", "components", "story", "lines.json")
OUT = os.path.join(ROOT, "public", "voice")
MODEL = os.environ.get("KOKORO", ".")

# who: (voice, speed, pitch). A pitch over 1 makes the throat smaller: a child, a youth.
CAST = {
    "Myra": ("af_sky", 0.95, 1.22),
    "Stickio": ("am_puck", 0.98, 1.04),
    "Father": ("bm_george", 0.95, 0.94),
    "Raider": ("am_onyx", 1.05, 0.93),
    "Warlord": ("am_fenrir", 0.85, 0.82),
}

voices = Kokoro(os.path.join(MODEL, "kokoro-v1.0.onnx"), os.path.join(MODEL, "voices-v1.0.bin"))
os.makedirs(OUT, exist_ok=True)
with open(LINES, encoding="utf-8") as f:
    lines = json.load(f)

for name, line in lines.items():
    voice, speed, pitch = CAST[line["who"]]
    # said a little slower or faster first, so that the change of pitch leaves the pace alone
    sound, rate = voices.create(line["text"], voice=voice, speed=speed / pitch, lang="en-gb" if voice.startswith("b") else "en-us")
    path = os.path.join(OUT, name)
    with wave.open(path + ".wav", "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes((np.clip(sound, -1, 1) * 32767).astype(np.int16).tobytes())
    shift = f"asetrate={int(rate * pitch)},aresample={rate},loudnorm=I=-17:TP=-2"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path + ".wav", "-af", shift, "-ar", "24000", "-b:a", "64k", path + ".mp3"], check=True)
    os.remove(path + ".wav")
    line["secs"] = round(len(sound) / rate / pitch, 2)

with open(LINES, "w", encoding="utf-8", newline="\n") as f:
    f.write("{\n" + ",\n".join(f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in lines.items()) + "\n}\n")
print(len(lines), "lines spoken")
