"""Original 20 s music bed + sound effects for the Biz Connect trivia reel.

Everything is synthesized here (no samples), so the track is royalty-free.
120 BPM, C - G - Am - F, with pops, ticks, whooshes and a "correct!" ding
timed to the animations in reel.html.

Usage: python3 promo/music.py out.wav
Needs numpy. Loudness is normalized afterwards with ffmpeg (see README).
"""
import sys
import wave

import numpy as np

SR = 48000
DUR = 20.0
N = int(SR * DUR)
BEAT = 0.5  # 120 BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t0, gain=1.0, pan=0.0):
    """Mix a mono signal in at time t0 (s), pan -1 (left) .. 1 (right)."""
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    sig = sig[: N - i0]
    lg = np.cos((pan + 1) * np.pi / 4) * gain
    rg = np.sin((pan + 1) * np.pi / 4) * gain
    L[i0:i0 + len(sig)] += sig * lg
    R[i0:i0 + len(sig)] += sig * rg


def tvec(d):
    return np.arange(int(d * SR)) / SR


def env_exp(t, tau, attack=0.004):
    e = np.exp(-t / tau)
    a = np.clip(t / attack, 0, 1)
    return e * a


def band(sig, lo, hi):
    """Brick-wall band-pass in the frequency domain (fine for short bursts)."""
    spec = np.fft.rfft(sig)
    f = np.fft.rfftfreq(len(sig), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(sig))


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------- harmony ----------
C, G, Am, F = [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]
PROG = [C, G, Am, F, C, G, Am, F, G, C]  # one chord per 2 s bar, cadence G -> C at the end
ROOTS = [36, 43, 45, 41, 36, 43, 45, 41, 43, 36]
END_GROOVE = 18.0  # drums stop here; the last C chord rings out

# Sidechain envelope (pad and bass duck on every kick) for a light "pumping" feel.
duck = np.ones(N)
for k in range(int(END_GROOVE / BEAT)):
    t = tvec(0.35)
    i0 = int(k * BEAT * SR)
    seg = 1 - 0.45 * np.exp(-t / 0.09)
    duck[i0:i0 + len(seg)] = np.minimum(duck[i0:i0 + len(seg)], seg)

pad = np.zeros(N)
for b, chord in enumerate(PROG):
    t0 = b * BAR
    d = BAR + 0.6 if b < len(PROG) - 1 else DUR - t0
    t = tvec(d)
    e = np.clip(t / 0.25, 0, 1) * np.clip((d - t) / 0.6, 0, 1)
    sig = np.zeros(len(t))
    for m in chord + [chord[0] + 12]:
        f = midi(m)
        for det in (-0.004, 0.004):
            ff = f * (1 + det)
            sig += np.sin(2 * np.pi * ff * t) + 0.18 * np.sin(4 * np.pi * ff * t)
    i0 = int(t0 * SR)
    pad[i0:i0 + len(t)] += sig[: N - i0] * e[: N - i0]
pad *= duck
add(pad, 0, 0.026, -0.15)
add(pad, 0, 0.026, 0.15)

# ---------- pluck arpeggio (8ths) ----------
for b, chord in enumerate(PROG):
    r, third, fifth = chord
    pattern = [r + 12, fifth + 12, third + 12, fifth + 12, r + 24, fifth + 12, third + 12, fifth + 12]
    steps = 8 if b < len(PROG) - 1 else 1
    for s in range(steps):
        t0 = b * BAR + s * BEAT / 2
        m = pattern[s]
        f = midi(m)
        dd = 0.6 if b < len(PROG) - 1 else 1.8
        t = tvec(dd)
        sig = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.05)
               + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.03))
        sig *= env_exp(t, 0.16 if b < len(PROG) - 1 else 0.7, 0.003)
        accent = 1.0 if s % 2 == 0 else 0.75
        add(sig, t0, 0.1 * accent, -0.35 if s % 2 == 0 else 0.35)

# ---------- bass (octave-bounce 8ths) ----------
bass = np.zeros(N)
for b, root in enumerate(ROOTS):
    if b * BAR >= END_GROOVE:
        t = tvec(DUR - b * BAR)
        f = midi(root)
        sig = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * env_exp(t, 0.9, 0.005)
        i0 = int(b * BAR * SR)
        bass[i0:i0 + len(t)] += sig[: N - i0]
        continue
    for s in range(8):
        m = root + (12 if s % 2 else 0)
        f = midi(m)
        t = tvec(0.24)
        sig = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)
               + 0.15 * np.sin(6 * np.pi * f * t)) * env_exp(t, 0.11, 0.005)
        sig *= np.clip((0.24 - t) / 0.02, 0, 1)
        i0 = int((b * BAR + s * BEAT / 2) * SR)
        bass[i0:i0 + len(t)] += sig[: N - i0] * (1 if s % 2 == 0 else 0.7)
bass *= np.maximum(duck, 0.75)
add(bass, 0, 0.16)

# ---------- drums ----------
def kick():
    t = tvec(0.4)
    f = 45 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env_exp(t, 0.13, 0.002) + 0.3 * band(noise(0.4), 1500, 6000) * env_exp(t, 0.004, 0.0005)


def clap():
    d = 0.35
    t = tvec(d)
    nz = band(noise(d), 900, 4500)
    e = np.zeros(len(t))
    for off in (0, 0.011, 0.022):
        tt = np.clip(t - off, 0, None)
        e += (t >= off) * np.exp(-tt / (0.012 if off < 0.02 else 0.09))
    return nz * e


def hat(open_=False):
    d = 0.25
    t = tvec(d)
    return band(noise(d), 7000, 16000) * env_exp(t, 0.06 if open_ else 0.022, 0.001)


def crash():
    d = 2.5
    t = tvec(d)
    return band(noise(d), 4000, 16000) * env_exp(t, 0.7, 0.003)


for k in range(int(END_GROOVE / BEAT)):
    t0 = k * BEAT
    add(kick(), t0, 0.42)
    if k % 2 == 1:
        add(clap(), t0, 0.11, 0.1)
    if t0 >= 2.0:
        add(hat(open_=(k % 4 == 3)), t0 + BEAT / 2, 0.07, 0.3)
        add(hat(), t0 + BEAT / 4, 0.03, -0.3)
add(kick(), END_GROOVE, 0.55)
add(crash(), 0.0, 0.05)
add(crash(), 11.75, 0.07)
add(crash(), END_GROOVE, 0.07)

# ---------- sound effects ----------
def pop(f0=600, f1=1100, d=0.09):
    t = tvec(d)
    f = f0 + (f1 - f0) * (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(t, d / 3, 0.002)


def tick(f=2200):
    t = tvec(0.05)
    return np.sin(2 * np.pi * f * t) * env_exp(t, 0.012, 0.001)


def whoosh(d=0.35):
    t = tvec(d)
    nz = band(noise(d), 500, 7000)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return nz * e


def bell(m, d=1.0):
    f = midi(m)
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.08)
            + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.04)) * env_exp(t, 0.35, 0.002)


# Scene A
add(pop(420, 900, 0.12), 0.1, 0.22)
add(tick(1800), 0.55, 0.1, -0.2)
add(tick(2000), 0.7, 0.1, 0.2)
add(whoosh(0.4), 1.0, 0.05)
add(whoosh(0.3), 2.72, 0.06)
# Scene B
add(tick(1800), 3.2, 0.08, -0.2)
add(tick(2000), 3.35, 0.08, 0.2)
add(whoosh(0.4), 3.55, 0.05)
for i, tt in enumerate((4.15, 4.3, 4.45, 4.6)):
    add(pop(500 + 120 * i, 950 + 160 * i), tt, 0.2, -0.4 + 0.27 * i)
add(pop(380, 760, 0.12), 4.95, 0.22)
add(tick(1300), 5.78, 0.22)
add(whoosh(0.3), 6.22, 0.06)
# Scene C
for i, tt in enumerate((7.0, 7.08, 7.16, 7.24)):
    add(tick(1500 + 150 * i), tt, 0.07, -0.3 + 0.2 * i)
add(tick(1300), 8.42, 0.22)
add(bell(84, 1.2), 8.5, 0.16, 0.1)    # C6
add(bell(91, 1.4), 8.62, 0.16, 0.2)   # G6
add(whoosh(0.3), 9.0, 0.05)
add(whoosh(0.3), 10.72, 0.06)
# Scene D
for n in range(6):
    add(tick(1400 + 180 * n), 11.3 + n * 0.17, 0.1, -0.25 + 0.1 * n)
for i, m in enumerate((72, 76, 79, 84)):
    add(bell(m, 1.4), 11.75 + i * 0.07, 0.13, -0.3 + 0.2 * i)
add(pop(500, 1200, 0.1), 12.1, 0.14)
add(whoosh(0.3), 14.22, 0.06)
# Scene E
add(pop(420, 900, 0.12), 14.65, 0.18)
add(whoosh(0.4), 15.25, 0.05)
add(pop(360, 820, 0.14), 15.35, 0.24)
add(bell(84, 1.0), 15.4, 0.08, -0.3)
add(bell(88, 1.0), 15.47, 0.08, 0.3)
add(pop(520, 1100, 0.1), 15.75, 0.2)

# ---------- master ----------
mix = np.stack([L, R], axis=1)
fade = np.clip((DUR - np.arange(N) / SR) / 1.4, 0, 1) ** 1.5
mix *= fade[:, None]
mix[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix /= np.max(np.abs(mix)) / 0.89

out = sys.argv[1] if len(sys.argv) > 1 else "music.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out)
