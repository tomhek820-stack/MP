#!/usr/bin/env python3
"""Generate sparse, original UI-like sound effects for the On-device AI episode."""
import math, random, struct, wave
from pathlib import Path
SR=48000
DURATION=30.0
events=[(0.35,880,0.11),(2.15,620,0.08),(6.35,740,0.09),(8.1,520,0.08),(10.8,980,0.12),(13.6,660,0.08),(18.1,780,0.10),(21.3,560,0.08),(25.1,920,0.10),(28.2,440,0.14)]
samples=[0.0]*int(SR*DURATION)
for start,freq,amp in events:
    n=int(SR*0.22); offset=int(start*SR)
    for i in range(n):
        t=i/SR; env=math.exp(-t*19)*(1-math.exp(-t*180))
        tone=math.sin(2*math.pi*freq*t)+0.22*math.sin(2*math.pi*freq*2.01*t)
        idx=offset+i
        if idx<len(samples): samples[idx]+=amp*env*tone
# Gentle low-level room texture, not continuous music.
random.seed(17)
for i in range(len(samples)):
    samples[i]=max(-0.95,min(0.95,samples[i]+random.uniform(-0.00012,0.00012)))
out=Path("out/on-device-ai-sfx.wav");out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h",int(v*32767)) for v in samples))
print(f"SFX_OK {out} duration={DURATION}s events={len(events)}")
