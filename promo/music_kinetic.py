"""Original 18 s beat + sound effects for the kinetic-type reel (reel-kinetic.html).

All synthesized here (no samples), so it's royalty-free. 120 BPM, Am - F - C - G - Am - F - G - C.
A tick on every word, a breakdown with a snare build under "can you 5/5?",
then the drop on "come play" and a hit on the logo.

Usage: python3 promo/music_kinetic.py out.wav   (then normalize with ffmpeg, see README)
"""
import sys
import wave

import numpy as np

SR = 48000
DUR = 18.0
N = int(SR * DUR)
BEAT = 0.5
BAR = 2.0
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tvec(d):
    return np.arange(int(d * SR)) / SR


def add(sig, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    sig = sig[: N - i0]
    L[i0:i0 + len(sig)] += sig * np.cos((pan + 1) * np.pi / 4) * gain
    R[i0:i0 + len(sig)] += sig * np.sin((pan + 1) * np.pi / 4) * gain


def env(t, tau, attack=0.004):
    return np.exp(-t / tau) * np.clip(t / attack, 0, 1)


def band(sig, lo, hi):
    spec = np.fft.rfft(sig)
    f = np.fft.rfftfreq(len(sig), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(sig))


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------- sections ----------
def drums_on(t):
    return t < 10.0 or 12.0 <= t < 16.0


def full(t):
    return 4.5 <= t < 10.0 or 12.0 <= t < 16.0


# ---------- harmony ----------
Am, F, C, G = [57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]
PROG = [Am, F, C, G, Am, F, G, C, C]
ROOTS = [33, 41, 36, 43, 33, 41, 43, 36, 36]

duck = np.ones(N)
for k in range(int(DUR / BEAT)):
    if not drums_on(k * BEAT):
        continue
    t = tvec(0.35)
    i0 = int(k * BEAT * SR)
    seg = 1 - 0.5 * np.exp(-t / 0.09)
    duck[i0:i0 + len(seg)] = np.minimum(duck[i0:i0 + len(seg)], seg[: N - i0])

pad = np.zeros(N)
for b, chord in enumerate(PROG):
    t0 = b * BAR
    d = min(BAR + 0.6, DUR - t0)
    t = tvec(d)
    e = np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.6, 0, 1)
    sig = np.zeros(len(t))
    for m in chord + [chord[0] + 12]:
        for det in (-0.005, 0.005):
            ff = midi(m) * (1 + det)
            sig += np.sin(2 * np.pi * ff * t) + 0.2 * np.sin(4 * np.pi * ff * t)
    i0 = int(t0 * SR)
    pad[i0:i0 + len(t)] += (sig * e)[: N - i0]
pad *= duck
add(pad, 0, 0.026, -0.2)
add(pad, 0, 0.026, 0.2)

# Pluck: 8th-note arpeggio in the full sections, held notes in the breakdown and outro.
for b, chord in enumerate(PROG):
    r, third, fifth = chord
    pattern = [r + 12, fifth + 12, third + 12, fifth + 12, r + 24, fifth + 12, third + 24, fifth + 12]
    for s in range(8):
        t0 = b * BAR + s * BEAT / 2
        if t0 >= DUR:
            break
        if not full(t0) and not (10.0 <= t0 < 12.0 and s % 2 == 0) and not (t0 >= 16.0 and s == 0):
            continue
        f = midi(pattern[s])
        long_ = t0 >= 16.0
        t = tvec(2.0 if long_ else 0.6)
        sig = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.05)
               + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.03)) * env(t, 0.8 if long_ else 0.16, 0.003)
        add(sig, t0, 0.1 * (1 if s % 2 == 0 else 0.75), -0.35 if s % 2 == 0 else 0.35)

# Bass
bass = np.zeros(N)
for b, root in enumerate(ROOTS):
    for s in range(8):
        t0 = b * BAR + s * BEAT / 2
        if t0 >= DUR:
            break
        if t0 >= 16.0:
            if s == 0:
                t = tvec(DUR - t0)
                f = midi(root)
                sig = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * env(t, 0.9, 0.005)
                i0 = int(t0 * SR)
                bass[i0:i0 + len(t)] += sig[: N - i0]
            continue
        if 10.0 <= t0 < 12.0:
            continue
        if not full(t0) and s % 2:
            continue
        m = root + (12 if s % 2 else 0)
        f = midi(m)
        t = tvec(0.24)
        sig = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)
               + 0.15 * np.sin(6 * np.pi * f * t)) * env(t, 0.11, 0.005) * np.clip((0.24 - t) / 0.02, 0, 1)
        i0 = int(t0 * SR)
        bass[i0:i0 + len(t)] += sig[: N - i0] * (1 if s % 2 == 0 else 0.7)
bass *= np.maximum(duck, 0.75)
add(bass, 0, 0.17)


# ---------- drums ----------
def kick():
    t = tvec(0.4)
    f = 45 + 115 * np.exp(-t / 0.035)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.13, 0.002)
            + 0.3 * band(noise(0.4), 1500, 6000) * env(t, 0.004, 0.0005))


def clap(tail=0.09):
    t = tvec(0.35)
    e = np.zeros(len(t))
    for off in (0, 0.011, 0.022):
        tt = np.clip(t - off, 0, None)
        e += (t >= off) * np.exp(-tt / (0.012 if off < 0.02 else tail))
    return band(noise(0.35), 900, 4500) * e


def hat(open_=False):
    t = tvec(0.25)
    return band(noise(0.25), 7000, 16000) * env(t, 0.06 if open_ else 0.022, 0.001)


def crash(d=2.5):
    t = tvec(d)
    return band(noise(d), 4000, 16000) * env(t, 0.7, 0.003)


for k in range(int(DUR / BEAT)):
    t0 = k * BEAT
    if not drums_on(t0):
        continue
    add(kick(), t0, 0.42)
    if t0 >= 2.0 and k % 2 == 1:
        add(clap(), t0, 0.11, 0.1)
    if t0 >= 2.0:
        add(hat(open_=(k % 4 == 3)), t0 + BEAT / 2, 0.07, 0.3)
    if full(t0):
        add(hat(), t0 + BEAT / 4, 0.03, -0.3)
        add(hat(), t0 + 3 * BEAT / 4, 0.03, -0.3)

# Breakdown build: claps speeding up and getting louder from 11 s to the drop at 12 s.
steps = [(11.0 + i * 0.125, 0.04 + 0.01 * i) for i in range(4)] + [(11.5 + i * 0.0625, 0.08 + 0.008 * i) for i in range(8)]
for tt, g in steps:
    add(clap(0.04), tt, g, 0.05)

# Riser under "can you 5/5?" (noise sweep + rising tone), 10.5 -> 12 s
d = 1.5
t = tvec(d)
p = t / d
riser = np.zeros(len(t))
for i0 in range(0, len(t), 2400):
    seg = noise(0.05)[: min(2400, len(t) - i0)]
    lo = 600 + 5000 * p[i0]
    riser[i0:i0 + len(seg)] = band(seg, lo, lo * 2.2)
riser *= p ** 2
tone = np.sin(2 * np.pi * np.cumsum(200 + 700 * p ** 2) / SR) * p ** 2 * 0.25
add(riser + tone, 10.5, 0.12)

add(kick(), 16.0, 0.5)
add(crash(), 0.0, 0.05)
add(crash(), 12.0, 0.08)
add(crash(), 14.0, 0.07)
add(crash(), 16.0, 0.06)


# ---------- sound effects ----------
def tick(f=2000):
    t = tvec(0.05)
    return np.sin(2 * np.pi * f * t) * env(t, 0.012, 0.001)


def pop(f0=500, f1=1000, d=0.1):
    t = tvec(d)
    f = f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d / 3, 0.002)


def whoosh(d=0.3):
    t = tvec(d)
    return band(noise(d), 500, 7000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2


def bell(m, d=1.2):
    f = midi(m)
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.08)
            + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.04)) * env(t, 0.35, 0.002)


def boom():
    t = tvec(1.2)
    f = 38 + 80 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.45, 0.003)


# A tick on every word, alternating pitch and pan.
WORDS = [0.0, 0.5, 2.0, 2.25, 2.5, 2.75, 3.5, 3.75, 4.5, 5.5, 6.5, 10.0, 10.25, 10.5, 12.0, 12.25, 12.5, 13.25]
for i, tt in enumerate(WORDS):
    add(tick(1800 if i % 2 else 2300), tt, 0.13, -0.25 if i % 2 else 0.25)
for tt in (0.5, 2.75, 7.5, 12.5, 13.25):
    add(whoosh(0.3), tt - 0.12, 0.05)
add(pop(400, 900, 0.12), 0.62, 0.16)        # wave emoji
add(pop(500, 1000), 3.0, 0.14)               # thinking emoji
add(pop(900, 350, 0.18), 3.85, 0.2)          # triangle drops in as the full stop
for tt in (4.5, 5.5, 6.5):
    add(boom(), tt, 0.35)                     # big number hits
for i, tt in enumerate((7.62, 7.68, 7.74, 7.8)):
    add(tick(1500 + 150 * i), tt, 0.07)
add(tick(1300), 8.42, 0.2)
add(bell(84), 8.5, 0.16, 0.1)                # correct!
add(bell(91, 1.4), 8.62, 0.16, 0.2)
for n in range(6):
    add(tick(1400 + 180 * n), 10.6 + n * 0.14, 0.08)
add(bell(88, 1.4), 11.4, 0.12)               # trophy
add(pop(450, 950, 0.12), 13.35, 0.14)        # pin
add(boom(), 14.0, 0.45)                      # logo hit
for i, m in enumerate((72, 76, 79, 84)):
    add(bell(m, 1.6), 14.0 + i * 0.06, 0.1, -0.3 + 0.2 * i)
add(whoosh(0.5), 14.6, 0.05)
add(pop(360, 820, 0.14), 15.1, 0.22)         # QR card
add(pop(520, 1100, 0.1), 15.4, 0.18)         # scan button

# ---------- master ----------
mix = np.stack([L, R], axis=1)
mix *= (np.clip((DUR - np.arange(N) / SR) / 1.4, 0, 1) ** 1.5)[:, None]
ramp = int(0.004 * SR)
mix[:ramp] *= np.linspace(0, 1, ramp)[:, None]
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix /= np.max(np.abs(mix)) / 0.89

out = sys.argv[1] if len(sys.argv) > 1 else "music_kinetic.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out)
