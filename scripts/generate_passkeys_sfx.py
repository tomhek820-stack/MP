import math, struct, wave
from pathlib import Path
RATE=48000
DURATION=30.0
samples=[0.0]*int(RATE*DURATION)
def tone(start,length,freq,gain,sweep=0):
 a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
 for i in range(max(0,n)):
  t=i/RATE; env=min(1,t/.008)*min(1,max(0,(length-t)/.035))
  samples[a+i]+=gain*env*math.sin(2*math.pi*(freq*t+.5*sweep*t*t))
def impact(start,gain=.11,freq=115):
 a=int(start*RATE); n=int(.22*RATE)
 for i in range(n):
  t=i/RATE; samples[a+i]+=gain*math.exp(-t*19)*math.sin(2*math.pi*(freq-35*t)*t)
def sweep(start,length,gain=.035):
 a=int(start*RATE); n=int(length*RATE)
 for i in range(max(0,min(n,len(samples)-a))):
  t=i/RATE; u=t/length; env=math.sin(math.pi*u)**1.5
  freq=180+900*u
  samples[a+i]+=gain*env*(math.sin(2*math.pi*freq*t)+.3*math.sin(2*math.pi*freq*1.7*t))
# Original low-volume UI cues aligned with five scene transitions and visible events.
for t in [.25,6.1,12.1,18.1,24.1]: impact(t,.12,95)
for t in [1.1,2.0,7.2,8.4,13.2,14.6,19.4,20.4,25.3,26.4]: tone(t,.12,900,.035,-250)
for t in [3.2,9.1,15.1,21.2,27.1]: sweep(t,.65,.035)
peak=max(abs(x) for x in samples) or 1
scale=.42/peak
out=Path("out/passkeys-sfx.wav"); out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
 w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
 buf=bytearray()
 for x in samples:
  q=max(-32767,min(32767,int(x*scale*32767)));buf.extend(struct.pack("<hh",q,q))
 w.writeframes(buf)
print(f"Generated {out}: {DURATION}s original synchronized stereo SFX")
