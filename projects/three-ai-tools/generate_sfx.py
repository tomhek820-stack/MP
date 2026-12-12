#!/usr/bin/env python3
"""Synthesize five original, sparse and peak-safe sound effects."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

OUT = Path("public/three-ai-tools")
OUT.mkdir(parents=True, exist_ok=True)
SR = 48000
RNG = np.random.default_rng(20261213)

def write(name, signal, peak=0.72):
    x = np.asarray(signal, dtype=np.float64)
    x = np.nan_to_num(x)
    m = np.max(np.abs(x)) if len(x) else 0
    if m:
        x = x * min(peak / m, 1.0)
    sf.write(OUT / name, x.astype(np.float32), SR, subtype="PCM_16")
    assert np.max(np.abs(x)) <= peak + 1e-6

t = np.arange(int(.095 * SR)) / SR
env = np.exp(-t * 42)
write("sfx-click.wav", (np.sin(2*np.pi*1680*t) + .38*np.sin(2*np.pi*2470*t)) * env * (1-.25*np.sin(2*np.pi*31*t)))

n = int(.52 * SR); t = np.arange(n) / SR
noise = np.convolve(RNG.normal(0, 1, n), np.ones(31)/31, mode="same")
env = np.sin(np.pi * np.clip(t/.52, 0, 1)) ** 1.7
write("sfx-swipe.wav", noise * env)

n = int(.38 * SR); t = np.arange(n) / SR
env = (1-np.exp(-t*65)) * np.exp(-t*7)
write("sfx-appear.wav", env * (.65*np.sin(2*np.pi*740*t) + .28*np.sin(2*np.pi*1110*t) + .12*np.sin(2*np.pi*1481*t)))

n = int(.62 * SR); x = np.zeros(n)
for start in [0.02, .13, .205, .37, .49]:
    k = int(start*SR); length = int(.025*SR)
    tt = np.arange(length)/SR
    burst = (np.sin(2*np.pi*(1050+RNG.uniform(-120,120))*tt) + .3*np.sin(2*np.pi*1900*tt))*np.exp(-tt*125)
    x[k:k+length] += burst
write("sfx-typing.wav", x)

n = int(.78 * SR); t = np.arange(n)/SR
low = np.sin(2*np.pi*(78-22*np.minimum(t/.78,1))*t)
body = low*np.exp(-t*5.8)
tick = np.sin(2*np.pi*1850*t)*np.exp(-t*75)
write("sfx-final-hit.wav", .9*body + .12*tick, peak=.78)
# Mix the sparse events against the exact same frame timeline used by Remotion.
timing = json.loads(Path("projects/three-ai-tools/motion-timing.json").read_text(encoding="utf-8"))
total = int(timing["totalFrames"] * SR / timing["fps"])
mix = np.zeros(total, dtype=np.float64)
voice_present = Path("public/voiceover.mp3").is_file()
for event in timing["sfxEvents"]:
    filename = "sfx-" + event["kind"] + ".wav"
    audio, rate = sf.read(OUT / filename)
    if rate != SR:
        raise ValueError(f"Unexpected sample rate: {filename}")
    offset = round(event["frame"] * SR / timing["fps"])
    gain = float(event["gain"]) * (0.30 if voice_present else 1.0)
    end = min(total, offset + len(audio))
    mix[offset:end] += audio[:end-offset] * gain
peak = float(np.max(np.abs(mix))) if len(mix) else 0.0
if peak > 0.45:
    mix *= 0.45 / peak
sf.write(OUT / "sfx-mix.wav", mix.astype(np.float32), SR, subtype="PCM_16")
assert len(mix) == total and np.isfinite(mix).all()
print(f"PROCEDURAL_SFX_OK events={len(timing['sfxEvents'])} mix={len(mix)/SR:.3f}s peak={np.max(np.abs(mix)):.3f} ducked={voice_present}")
