import json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
TL = json.load(open('vo/timeline.json')); S = TL['S']; D = TL['D']; TOT = TL['total'] + 0.3
N = int(TOT * SR); rng = np.random.default_rng(1)
def z(): return np.zeros(N)
def t_(d): return np.arange(int(d * SR)) / SR
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i]; buf[i:i + len(x)] += x * g
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(n, a, r):
    e = np.ones(n); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai); ri = min(n, int(r * SR)); e[-ri:] *= np.linspace(1, 0, ri); return e
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def kick(g=1.0, d=0.35):
    t = t_(d); f = 50 + 110 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * g
def snare(d=0.2):
    t = t_(d); return (bp(rng.standard_normal(len(t)), 1200, 7000) * 0.8 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 22)
def hat(d=0.05):
    t = t_(d); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 80) * 0.5
def pluck(m, d=0.6, bright=1.0):
    t = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) / k ** (1.6 / bright) for k in range(1, 6)); return x * np.exp(-t * 6) * env(len(t), 0.003, 0.05)
def saw(m, d, det=0.0):
    t = t_(d); f = hz(m) * (1 + det); return 2 * ((t * f) % 1) - 1
def pad(ms, d, cut=900):
    x = sum(saw(m, d, dt) for m in ms for dt in (-0.004, 0.004)) / (2 * len(ms)); return lp(x, cut) * env(int(d * SR), 0.6, 0.8)
def bass(m, d):
    t = t_(d); return (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)) * env(len(t), 0.005, 0.08)
def noise_sweep(d, f0, f1, g=1.0):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        k = i / n; f = f0 + (f1 - f0) * k; out[i:i + seg] = bp(x[i:i + seg], max(80, f * 0.7), min(18000, f * 1.3), 1)
    return out * g

music = z()
BEAT = 0.6; BAR = BEAT * 4
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
fx = S[11] + D[11] * 0.86

def groove(a, b, energy=1.0, chords=CH, mel=True):
    t = a; bar = 0
    while t < b - 0.05:
        ch = chords[bar % len(chords)]
        for q in range(4):
            bt = t + q * BEAT
            if bt >= b: break
            if q in (0, 2) or (energy > 1.2 and q == 3): add(music, kick(), bt, 0.9 * min(energy, 1.3))
            if q in (1, 3): add(music, snare(), bt, 0.35 * energy)
            add(music, hat(), bt, 0.5); add(music, hat(), bt + BEAT / 2, 0.3)
            add(music, bass(ch[0] - 24, BEAT * 0.9), bt, 0.45)
            if mel:
                for j, m in enumerate(ch): add(music, pluck(m + 12, 0.5), bt + (0.0 if q % 2 == 0 else BEAT / 2) + j * 0.02, 0.12)
        if energy > 1.2: add(music, pad([m + 12 for m in ch], BAR), t, 0.28)
        t += BAR; bar += 1

# A: light groove (street)
groove(0.0, S[7], 0.9)
# sad trombone after the fall
for i, m in enumerate([62, 61, 60, 59]):
    d = 0.32 if i < 3 else 0.9; x = lp(saw(m, d), 1400) * env(int(d * SR), 0.02, 0.1)
    if i == 3: x *= 1 + 0.3 * np.sin(2 * np.pi * 6 * t_(d))
    add(music, x, S[5] + 3.1 + i * 0.34, 0.22)
# B: mystery (night + match lost)
add(music, pad([45, 52, 57, 60], fx - S[7] + 0.2, 600), S[7], 0.5)
t = S[7]
while t < fx - 0.1: add(music, kick(0.8, 0.4), t, 0.55); add(music, kick(0.6, 0.4), t + 0.28, 0.35); t += 1.3
for i, m in enumerate([76, 72, 69, 71, 76, 74, 72, 64]): add(music, pluck(m, 1.4, 2.0), S[7] + 0.6 + i * 1.6, 0.09)
add(music, noise_sweep(2.2, 300, 9000) * np.linspace(0, 1, int(2.2 * SR)) ** 2, fx - 2.2, 0.35)  # riser
# C: epic groove from the transformation
add(music, kick(1.3, 1.2), fx, 1.0); add(music, lp(rng.standard_normal(int(2.0 * SR)), 1200) * np.exp(-t_(2.0) * 2.5), fx, 0.6)
groove(fx + 0.6, S[15], 1.5, [[53, 57, 60], [55, 59, 62], [57, 60, 64], [57, 60, 64]])
# D: cliffhanger
add(music, pad([45, 48, 52, 56], S[16] - S[15] + 0.3, 500), S[15], 0.5)
for k in range(2): add(music, lp(saw(33, 0.9) + saw(45, 0.9), 700) * env(int(0.9 * SR), 0.005, 0.6), S[15] + 2.4 + k * 0.7, 0.45)
# E: outro groove
groove(S[16], TOT, 1.25, [[53, 57, 60], [55, 59, 62], [57, 60, 64], [57, 60, 64]])
music[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))

# ---------- SFX ----------
sfx = z()
def whoosh(at, d=0.5, g=0.6): x = noise_sweep(d, 400, 5000) * np.sin(np.linspace(0, np.pi, int(d * SR))); add(sfx, x, at, g)
def thump(at, g=0.8):
    add(sfx, kick(1, 0.2), at, g); add(sfx, bp(rng.standard_normal(int(0.06 * SR)), 400, 3000) * np.exp(-t_(0.06) * 60), at, 0.5 * g)
def swish(at, g=0.5): add(sfx, hp(rng.standard_normal(int(0.35 * SR)), 2500) * np.exp(-t_(0.35) * 9), at, g)
def chime(at, g=0.25):
    for i, m in enumerate([84, 88, 91, 96, 100]): add(sfx, pluck(m, 1.2, 3), at + i * 0.07, g)
def cheer(at, d, g=0.5):
    n = int(d * SR); x = bp(rng.standard_normal(n), 400, 3500, 2); m = 0.7 + 0.3 * np.sin(2 * np.pi * 0.9 * t_(d)) * np.sin(2 * np.pi * 2.3 * t_(d)); add(sfx, x * m * env(n, 0.15, min(d * 0.5, 1.2)), at, g)
add(sfx, kick(1.2, 0.8), 0.05, 0.6); whoosh(0.05, 0.4, 0.4)
whoosh(S[1] + 0.75, 0.6, 0.9); whoosh(S[1] + 1.95, 0.6, 0.9)
thump(S[2] + 1.13); swish(S[2] + 1.7)
thump(S[3] + 0.43); thump(S[3] + 0.95, 0.6)
whoosh(S[5] + 2.35, 0.35, 0.5); thump(S[5] + 3.0, 0.9)
whoosh(S[6] + 0.45, 0.35, 0.5); thump(S[6] + 1.0, 0.9)
thump(S[7] + 0.2, 0.4)
add(sfx, hp(rng.standard_normal(int(0.25 * SR)), 1500) * np.exp(-t_(0.25) * 14), S[9], 0.35)  # paper
cheer(S[10], S[11] - S[10], 0.12)
add(sfx, kick(1, 0.15), S[11] + 0.6, 0.4); chime(S[11] + 0.65); chime(fx, 0.35)
for i in range(6): chime(S[12] + 0.3 + i * 0.7, 0.12)
cheer(S[12], S[13] - S[12], 0.1)
for k in range(5): whoosh(S[13] + k * 0.32, 0.3, 0.35)
thump(S[13] + 1.82, 1.0); swish(S[13] + 2.95, 0.7)
cheer(S[13] + 2.9, 5.0, 0.6); add(sfx, kick(1.3, 1.0), S[14] - 0.05, 0.9)
cheer(S[16], TOT - S[16], 0.25)

# ---------- VO + ducking ----------
vo = z()
for i, s in enumerate(S):
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', f'vo/l{i}.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), dtype=np.float32).astype(float)
    x = x / (np.abs(x).max() + 1e-9) * 0.9; add(vo, x, s)
venv = np.convolve(np.abs(vo) > 0.02, np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); venv = np.clip(venv * 4, 0, 1)
venv = lp(venv, 4, 1)
duck = 1 - 0.55 * np.clip(venv, 0, 1)
mix = music * 0.42 * duck + sfx * 0.55 + vo * 1.0
mix = np.tanh(mix * 1.1) * 0.9
st = np.stack([mix, mix], 1).astype(np.float32)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'mix.wav'], input=st.tobytes(), check=True)
print('ok', TOT)
