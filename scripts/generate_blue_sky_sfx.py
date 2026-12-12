import math, struct, wave
from pathlib import Path
RATE=48000; DURATION=15.0; N=int(RATE*DURATION); buf=[0.0]*N
def add_tone(start,dur,freq,amp,noise=False,sweep=0):
 a=int(start*RATE); n=min(int(dur*RATE),N-a)
 for j in range(max(0,n)):
  t=j/RATE; env=min(1,t/.035)*min(1,(dur-t)/.12)
  v=(math.sin(j*12.9898+start*78.2)*.55+math.sin(j*78.233)*.3) if noise else math.sin(2*math.pi*(freq*t+sweep*t*t/2))
  buf[a+j]+=amp*max(0,env)*v
for st in (.15,3,6,9,12):
 add_tone(st,.85,420,.12,sweep=-180);add_tone(st,.55,1100,.035,sweep=500)
add_tone(3,1.6,180,.10,noise=True)
for i in range(16):add_tone(6+i*.13,.22,720+i*37,.055,sweep=90)
add_tone(9.1,.9,620,.11,sweep=-300);add_tone(12.2,1.4,330,.08,sweep=-100)
for i in range(N):
 t=i/RATE;buf[i]+=.012*math.sin(2*math.pi*72*t)*(.65+.35*math.sin(2*math.pi*.18*t))
peak=max(abs(x) for x in buf) or 1;scale=.72/peak
Path("out").mkdir(exist_ok=True)
with wave.open("out/blue-sky-sfx.wav","wb") as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,x*scale))*32767)) for x in buf))
print(f"Generated synchronized 15s SFX: peak={peak:.4f}")
