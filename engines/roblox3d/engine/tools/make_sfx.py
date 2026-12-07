"""Synthesize the kit's extra sound effects (original, free to use): clap, applause, freeze, marker.
python tools/make_sfx.py [sfx_dir]"""
import json, os, sys, wave
import numpy as np

SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sfx')
rng = np.random.default_rng(7)


def save(name, x):
    x = np.clip(x / (np.abs(x).max() + 1e-9) * 0.89, -1, 1)
    with wave.open(os.path.join(out, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


def bandnoise(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(f, n)


def clap(var=0):
    n = int(0.16 * SR); t = np.arange(n) / SR
    x = bandnoise(n, 700 + var * 150, 7000)
    env = np.exp(-t * (38 + var * 6))
    # three tiny bursts = the hand smack
    for d in (0.0, 0.008, 0.017):
        k = int(d * SR); env[k:k + 60] += 1.4
    return x * env


save('clap', clap())
# applause: ~70 people, each clapping 3-5 times a second for 3 s, plus a soft roar
dur = 3.2; n = int(dur * SR); x = np.zeros(n)
for p in range(70):
    rate = rng.uniform(3, 5); ph = rng.uniform(0, 1 / rate); g = rng.uniform(0.3, 1.0)
    c = clap(rng.integers(0, 4)) * g
    t = ph
    while t < dur - 0.2:
        k = int(t * SR); x[k:k + len(c)] += c[: n - k]; t += 1 / rate * rng.uniform(0.9, 1.1)
fade = np.ones(n); fade[: int(0.15 * SR)] = np.linspace(0, 1, int(0.15 * SR)); fade[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR))
save('applause', x * fade)
# freeze: bright glassy "shing" falling into a sparkle
n = int(0.8 * SR); t = np.arange(n) / SR
f = 3200 * np.exp(-t * 2.5) + 900
tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4)
sp = bandnoise(n, 5000, 12000) * np.exp(-t * 7) * 0.5
hit = bandnoise(n, 200, 1500) * np.exp(-t * 30) * 0.8
save('freeze', tone * 0.7 + sp + hit)
# marker squeak
n = int(0.5 * SR); t = np.arange(n) / SR
f = 1800 + 400 * np.sin(t * 2 * np.pi * 9)
save('marker', np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(t * 60)) * np.minimum(1, t * 30) * np.exp(-t * 2))

pk = os.path.join(out, 'pack.json')
pack = json.load(open(pk)) if os.path.exists(pk) else {}
pack.update({'clap': {'gain': 0, 'lead': 0.005}, 'applause': {'gain': -2}, 'freeze': {'gain': -3, 'lead': 0.02}, 'marker': {'gain': -6}})
json.dump(pack, open(pk, 'w'), indent=2)
print('sfx written to', os.path.abspath(out))
