#!/usr/bin/env python3
"""Create original procedural UI sound effects for the NFC payment explainer."""
from pathlib import Path
import numpy as np, wave
SR=48000
D=40.0
t=np.arange(int(SR*D),dtype=np.float32)/SR
mix=np.zeros_like(t)
rng=np.random.default_rng(241213)
# Very quiet non-musical electronic room tone: filtered air + a faint device hum.
# This bridges intentional visual beats without turning the effects-only track into music.
air=rng.normal(0,1,len(t)).astype(np.float32)
air=np.convolve(air,np.ones(96,dtype=np.float32)/96,mode="same")
mix += air * 0.018
mix += np.sin(2*np.pi*72*t).astype(np.float32) * (0.0035 + 0.0015*np.sin(2*np.pi*0.22*t))
# Sparse micro-interface ticks keep the sound design alive between major events.
for at in np.arange(0.75, D, 1.35):
    click(float(at))
def add(at,dur,signal,gain=0.2):
    start=int(at*SR); end=min(len(mix),start+len(signal))
    if end>start: mix[start:end]+=gain*signal[:end-start]
def tone(at,freq,dur=.18,gain=.15,slide=0):
    x=np.arange(int(SR*dur),dtype=np.float32)/SR
    phase=2*np.pi*(freq*x+slide*x*x/2)
    env=np.exp(-x*18)*np.minimum(1,x*80)
    add(at,dur,np.sin(phase)*env,gain)
def sweep(at,dur=.55,low=1600,high=180,gain=.14):
    x=np.arange(int(SR*dur),dtype=np.float32)/SR
    n=rng.normal(0,1,len(x)).astype(np.float32)
    smooth=np.convolve(n,np.ones(48,dtype=np.float32)/48,mode="same")
    freq=low+(high-low)*x/dur
    ph=2*np.pi*np.cumsum(freq)/SR
    env=np.sin(np.pi*x/dur)**2
    add(at,dur,(.65*smooth+.35*np.sin(ph))*env,gain)
def click(at):
    x=np.arange(int(SR*.045),dtype=np.float32)/SR
    add(at,.045,rng.normal(0,1,len(x)).astype(np.float32)*np.exp(-x*130),.11)
for at in [0.18,6.72,13.35,20.02,26.68,33.35,38.1]: sweep(at,.42)
for at,f in [(1.2,520),(4.8,760),(7.1,640),(9.3,820),(13.7,480),(16.1,900),(20.7,550),(23.2,690),(27.0,660),(30.1,880),(35.5,740),(37.4,1040)]: tone(at,f,.22,.14,120)
for at in [2.0,8.4,14.8,17.1,21.4,24.0,28.3,31.5,36.2]: click(at)
peak=np.max(np.abs(mix))
if peak: mix=np.tanh(mix/peak*1.8)*.7
out=Path("out/nfc-payment-sfx.wav"); out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((mix*32767).astype("<i2").tobytes())
print(f"created {out} ({D:.1f}s, {SR}Hz)")
