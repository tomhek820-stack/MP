#!/usr/bin/env python3
"""Generate deterministic original GPS explainer UI sound effects (no music/voice)."""
import math, random, wave, struct
from pathlib import Path
SR=24000; FPS=30; FRAMES=900; N=SR*FRAMES//FPS
mix=[0.0]*N
random.seed(42026)
events=[(6,"ping"),(24,"click"),(42,"whoosh"),(64,"ping"),(96,"whoosh"),(135,"ping"),(176,"ping"),(220,"whoosh"),(282,"click"),(310,"tick"),(344,"tick"),(390,"ping"),(430,"whoosh"),(470,"whoosh"),(520,"ping"),(580,"ping"),(630,"confirm"),(680,"whoosh"),(735,"ping"),(790,"confirm"),(825,"whoosh"),(870,"confirm")]
def sample(kind,t,duration):
    env=math.exp(-t* (7 if kind=="whoosh" else 15 if kind=="confirm" else 28))
    if kind=="whoosh":
        noise=random.uniform(-1,1)
        return noise*math.sin(math.pi*min(1,t/duration))**1.5*env*.22
    if kind=="tick": return math.sin(2*math.pi*1450*t)*env*.18
    if kind=="click": return (math.sin(2*math.pi*1250*t)+.35*math.sin(2*math.pi*2100*t))*env*.2
    if kind=="confirm": return (math.sin(2*math.pi*660*t)+.5*math.sin(2*math.pi*990*t))*env*.18
    return (math.sin(2*math.pi*880*t)+.3*math.sin(2*math.pi*1320*t))*env*.16
for frame,kind in events:
    offset=round(frame*SR/FPS); duration=.42 if kind=="whoosh" else .25
    length=min(int(duration*SR),N-offset)
    for i in range(length):
        mix[offset+i]+=sample(kind,i/SR,duration)
peak=max(abs(x) for x in mix) or 1
gain=min(1,.72/peak)
out=Path("public/gps");out.mkdir(parents=True,exist_ok=True)
with wave.open(str(out/"sfx.wav"),"wb") as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,x*gain))*32767)) for x in mix))
assert len(mix)==N and max(abs(x*gain) for x in mix)<=.720001
print(f"GPS_SFX_OK events={len(events)} duration={N/SR:.2f}s peak={max(abs(x*gain) for x in mix):.3f}")
