import math, random, struct, wave
from pathlib import Path

SR=48000
DURATION=30.0
random.seed(505)
samples=[0.0]*int(SR*DURATION)

def add_tone(start, length, freq, amp, decay=8.0, sweep=0.0):
    i0=int(start*SR); n=int(length*SR)
    for i in range(n):
        t=i/SR
        env=math.exp(-decay*t)*(min(1.0,t*80))
        phase=2*math.pi*(freq*t + 0.5*sweep*t*t)
        v=amp*env*(math.sin(phase)+0.22*math.sin(phase*2.01))
        if i0+i<len(samples): samples[i0+i]+=v

def add_noise(start,length,amp,decay=18.0,lowpass=0.0):
    i0=int(start*SR); n=int(length*SR); prev=0.0
    for i in range(n):
        t=i/SR; raw=random.uniform(-1,1)
        prev=prev*(1-lowpass)+raw*lowpass if lowpass else raw
        env=math.exp(-decay*t)*(min(1.0,t*100))
        if i0+i<len(samples): samples[i0+i]+=amp*env*prev

# Discrete glass contact accents at each narrative beat; deliberately no speech/music.
for t in (1.55, 5.3, 11.1, 17.2, 23.5, 27.2):
    add_tone(t,0.22,820,0.12,decay=20)
    add_noise(t,0.10,0.035,decay=35,lowpass=0.18)
# Sensor scan pulses and restrained electronic transitions.
for t in (6.2,7.0,8.0,12.0,13.0,14.0,18.0,19.0,20.0):
    add_tone(t,0.16,520,0.045,decay=14,sweep=180)
for start in (9.0,15.0,21.0,24.0):
    for k in range(7):
        add_tone(start+k*0.075,0.11,330+k*75,0.018,decay=22)
# Soft tracking swells.
for start in (17.4,18.2,19.0,20.1):
    add_noise(start,0.45,0.022,decay=4,lowpass=0.12)
# Fade edges and conservative peak normalization.
peak=max(abs(x) for x in samples) or 1
gain=min(0.72,0.68/peak)
out=Path("out"); out.mkdir(exist_ok=True)
with wave.open(str(out/"touch-sfx.wav"),"wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    frames=bytearray()
    for i,x in enumerate(samples):
        t=i/SR
        fade=min(1.0,t/0.08,(DURATION-t)/0.25)
        v=max(-1,min(1,x*gain*fade))
        q=int(v*32767)
        frames.extend(struct.pack("<hh",q,q))
    w.writeframes(frames)
print("WROTE out/touch-sfx.wav", "duration", DURATION, "peak", peak*gain)
