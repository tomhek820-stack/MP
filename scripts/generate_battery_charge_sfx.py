import math, struct, wave
from pathlib import Path
RATE=48000
DURATION=30.0
samples=[0.0]*int(RATE*DURATION)
def tone(start,length,freq,gain,sweep=0):
 a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
 for i in range(max(0,n)):
  t=i/RATE; env=min(1,t/.012)*min(1,max(0,(length-t)/.05))
  samples[a+i]+=gain*env*math.sin(2*math.pi*(freq*t+.5*sweep*t*t))
def impact(start,gain=.12):
 a=int(start*RATE); n=int(.22*RATE)
 for i in range(min(n,len(samples)-a)):
  t=i/RATE; samples[a+i]+=gain*math.exp(-t*20)*math.sin(2*math.pi*(110-70*t)*t)
for t,f in [(0.25,520),(1.4,760),(3.2,980),(5.2,640),(6.4,1120),(8.0,880),(10.1,520),(12.2,760),(15.1,600),(17.3,880),(19.1,1060),(21.1,480),(23.2,660),(25.2,760),(27.1,920),(29.0,1180)]:
 tone(t,.24,f,.055,120)
for t in [0.05,4.8,9.8,14.8,20.8,24.8,29.2]: impact(t,.10)
peak=max(abs(x) for x in samples) or 1
out=Path("out/battery-charge-sfx.wav");out.parent.mkdir(exist_ok=True)
with wave.open(str(out),"wb") as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE)
 frames=bytearray()
 for x in samples:
  q=max(-32767,min(32767,int(x/peak*.42*32767)));frames.extend(struct.pack("<hh",q,q))
 w.writeframes(frames)
print(f"Generated {out}, {DURATION}s stereo")
