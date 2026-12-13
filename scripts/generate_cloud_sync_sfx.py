import math, struct, wave
from pathlib import Path

RATE=48000
DURATION=15.0
samples=[0.0]*int(RATE*DURATION)

def add_tone(start, length, freq, gain, sweep=0.0):
    a=max(0,int(start*RATE)); n=min(len(samples)-a,int(length*RATE))
    for i in range(max(0,n)):
        t=i/RATE
        env=min(1.0,t/0.012)*min(1.0,max(0.0,(length-t)/0.045))
        phase=2*math.pi*(freq*t + 0.5*sweep*t*t)
        samples[a+i]+=gain*env*math.sin(phase)

def add_noise_sweep(start,length,gain):
    a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
    for i in range(max(0,n)):
        t=i/RATE
        env=(t/max(length,1e-4))*max(0,1-t/length)**2
        noise=math.sin(2*math.pi*(160+900*t)*t)+0.45*math.sin(2*math.pi*(410+1500*t)*t)
        samples[a+i]+=gain*env*noise

# Original, synthesized UI accents; no sampled or third-party audio.
for t in (0.35,3.12,6.15,9.12,12.15):
    add_tone(t,0.11,1050,0.19,sweep=-1800)
for t in (2.65,5.65,8.65,11.65):
    add_noise_sweep(t,0.42,0.13)
add_tone(9.55,0.55,520,0.11,sweep=700)
add_tone(12.65,0.8,660,0.09,sweep=440)

peak=max(abs(x) for x in samples) or 1.0
scale=0.72/peak
out=Path("out/cloud-sync-sfx.wav")
out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
    frames=bytearray()
    for x in samples:
        q=max(-32767,min(32767,int(x*scale*32767)))
        frames.extend(struct.pack("<hh",q,q))
    w.writeframes(frames)
print(f"Generated {out} ({DURATION:.1f}s, {RATE}Hz stereo)")
