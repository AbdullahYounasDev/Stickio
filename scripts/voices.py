"""Makes the game's cries in public/sounds. No recordings: each is a throat (a buzzing pulse)
shaped by a mouth (four resonances). Run: python scripts/voices.py  (needs numpy and ffmpeg)."""
import os, subprocess, wave
import numpy as np

RATE = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sounds")


def curve(points, n):
    at, value = zip(*points)
    return np.interp(np.linspace(0, 1, n), at, value)


def resonate(x, freq, width):
    y = np.zeros_like(x)
    c = -np.exp(-2 * np.pi * width / RATE)
    b = 2 * np.exp(-np.pi * width / RATE) * np.cos(2 * np.pi * freq / RATE)
    a = 1 - b - c
    y1 = y2 = 0.0
    for n in range(len(x)):
        y[n] = a[n] * x[n] + b[n] * y1 + c * y2
        y1, y2 = y[n], y1
    return y


def cry(name, length, pitch, *, loud, tremble=0.012, rate=5.5, breath=0.06, size=1.0, rough=0.0, seed=1):
    rng = np.random.default_rng(seed)
    n = int(length * RATE)
    t = np.arange(n) / RATE
    # no voice holds a note exactly: a slow waver, and a little unsteadiness
    drift = np.convolve(rng.standard_normal(n), np.ones(600) / 600, mode="same") * 0.5
    f0 = curve(pitch, n) * (1 + tremble * np.sin(2 * np.pi * rate * t) + drift * 0.35)
    phase = np.cumsum(f0) / RATE % 1
    # the vocal folds: open slowly, snap shut
    open_, close = 0.6, 0.16
    pulse = np.where(phase < open_, 0.5 - 0.5 * np.cos(np.pi * phase / open_),
                     np.where(phase < open_ + close, np.cos(np.pi * (phase - open_) / (2 * close)), 0.0))
    source = np.diff(pulse, prepend=pulse[0])
    source += rng.standard_normal(n) * breath * 0.02 * (0.4 + pulse)
    if rough:  # a growl: the throat catching
        source *= 1 - rough * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f0 / 3) / RATE))
    voice = source
    # the mouth opening from "uh" into "aah", and half closing again
    for start, open_at, end, width in [(560, 760, 620, 90), (1180, 1150, 1100, 110), (2450, 2550, 2400, 170), (3350, 3400, 3300, 260)]:
        voice = resonate(voice, curve([(0, start), (0.18, open_at), (0.75, open_at), (1, end)], n) * size, width)
    voice -= 0.86 * np.concatenate(([0], voice[:-1]))  # the lips brighten it
    voice *= curve(loud, n)
    voice = voice / np.max(np.abs(voice)) * 0.8
    path = os.path.join(OUT, name)
    with wave.open(path + ".wav", "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((voice * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path + ".wav", "-b:a", "64k", path + ".mp3"], check=True)
    os.remove(path + ".wav")


SWELL = [(0, 0), (0.07, 0.8), (0.3, 1), (0.7, 0.75), (1, 0)]
BURST = [(0, 0), (0.04, 1), (0.35, 0.8), (1, 0)]

# running for his life: high, shaking, breaking upward
cry("fear1", 1.15, [(0, 330), (0.15, 470), (0.55, 430), (1, 350)], loud=SWELL, tremble=0.055, rate=8.5, breath=0.5, size=1.08, seed=2)
cry("fear2", 0.95, [(0, 390), (0.3, 520), (0.6, 440), (1, 500)], loud=SWELL, tremble=0.07, rate=10, breath=0.6, size=1.1, seed=3)
# the victor: full and steady, rising and settling
cry("victory", 1.5, [(0, 140), (0.25, 196), (0.7, 194), (1, 165)], loud=[(0, 0), (0.18, 0.75), (0.45, 1), (0.75, 0.85), (1, 0)], tremble=0.016, breath=0.1, seed=4)
# a man cut down: short and falling
cry("die1", 0.6, [(0, 250), (0.12, 280), (1, 120)], loud=BURST, breath=0.35, seed=5)
cry("die2", 0.7, [(0, 210), (0.2, 230), (1, 95)], loud=BURST, breath=0.4, size=0.96, seed=6)
cry("die3", 0.55, [(0, 300), (0.1, 330), (1, 150)], loud=BURST, breath=0.3, size=1.05, seed=7)
cry("fallen", 1.2, [(0, 230), (0.15, 265), (1, 100)], loud=SWELL, tremble=0.025, breath=0.3, seed=8)
# the Warlord: deep, a big chest, a little gravel
cry("warlord-roar", 1.5, [(0, 88), (0.2, 128), (0.7, 118), (1, 80)], loud=SWELL, tremble=0.02, breath=0.25, size=0.82, rough=0.45, seed=9)
cry("warlord-groan", 0.8, [(0, 118), (0.3, 105), (1, 70)], loud=BURST, breath=0.35, size=0.82, rough=0.3, seed=10)
cry("warlord-die", 1.9, [(0, 130), (0.15, 140), (1, 55)], loud=SWELL, tremble=0.03, rate=4, breath=0.4, size=0.8, rough=0.4, seed=11)
