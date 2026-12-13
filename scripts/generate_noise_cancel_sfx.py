import math, struct, wave
from pathlib import Path
RATE=48000
DURATION=40.0
samples=[0.0]*int(RATE*DURATION)
def tone(start,length,freq,gain,sweep=0.0):
 a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
 for i in range(max(0,n)):
  t=i/RATE; env=min(1,t/.012)*min(1,max(0,(length-t)/.045))
  samples[a+i]+=gain*env*math.sin(2*math.pi*(freq*t+.5*sweep*t*t))
def noise(start,length,gain,low=90,high=900):
 a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
 for i in range(max(0,n)):
  t=i/RATE; u=t/max(length,1e-6); env=math.sin(math.pi*u)**1.3; freq=low+(high-low)*u
  samples[a+i]+=gain*env*(math.sin(2*math.pi*freq*t)+.42*math.sin(2*math.pi*freq*1.71*t)+.2*math.sin(2*math.pi*freq*.47*t))*.55
def impact(start,gain=.18,freq=115):
 a=int(start*RATE); n=int(.32*RATE)
 for i in range(n):
  t=i/RATE; samples[a+i]+=gain*math.exp(-t*17)*math.sin(2*math.pi*(freq-42*t)*t)
# 00-04: environment and passing traffic.
noise(.12,2.5,.19,65,620); tone(1.05,.95,145,.12,-28); noise(2.25,1.25,.15,110,1100); impact(3.35,.13,92)
# 04-08: microphone acquisition and scan.
for tm in [4.25,4.72,5.18,5.64,6.10,6.56,7.02,7.48]: tone(tm,.075,880,.075,-240)
noise(4.8,1.25,.085,420,1500); tone(7.65,.35,740,.10,260)
# 08-12: paired phase signals converge.
tone(8.18,.8,520,.12,180); tone(8.92,.8,520,.12,-180); tone(9.72,.55,680,.10,-340); tone(10.35,.55,680,.10,340); impact(11.05,.20,88); tone(11.25,.55,410,.10,-180)
# 12-16: frequency contrast.
noise(12.15,1.9,.12,55,240); tone(12.5,1.4,82,.07,-8)
for tm in [13.0,13.48,14.08,14.72,15.3]: impact(tm,.09,210)
# 16-20: adaptive monitoring.
for tm in [16.15,16.55,16.95,17.35,17.75,18.15,18.55,18.95]: tone(tm,.08,980,.07,-300)
tone(17.1,.65,560,.11,240); tone(18.1,.65,560,.10,-240)
# 20-24: passive seal.
noise(20.15,1.4,.11,300,2200); tone(21.0,.65,250,.08,-80); noise(22.05,1.3,.06,450,2400); impact(23.3,.12,130)
# 24-28: local cancellation field.
noise(24.1,1.0,.13,80,900); tone(24.6,.6,420,.10,180); tone(25.3,.7,420,.08,-180); impact(26.2,.18,95); tone(27.1,.6,740,.08,140)
# 28-32: seal check.
for tm in [28.2,28.8,29.4,30.0,30.6,31.2]: tone(tm,.10,820,.075,-170)
noise(29.1,1.2,.055,520,1800); tone(31.45,.45,960,.07,-260)
# 32-36: transient limitations.
noise(32.15,1.7,.09,65,230); tone(32.3,1.1,96,.08,-12)
for tm in [33.05,33.65,34.25,34.85,35.45]: impact(tm,.11,245)
# 36-40: restrained signature.
noise(36.1,1.0,.035,90,360); tone(36.55,.7,620,.075,120); tone(37.35,.75,830,.075,90); tone(38.25,.65,990,.07,-100); tone(39.0,.8,660,.065,-55)
peak=max(abs(x) for x in samples) or 1.0; scale=.58/peak
out=Path("out/noise-cancel-sfx.wav"); out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
 w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE); buf=bytearray()
 for x in samples:
  q=max(-32767,min(32767,int(x*scale*32767))); buf.extend(struct.pack("<hh",q,q))
 w.writeframes(buf)
print(f"Generated {out}: {DURATION}s, {RATE}Hz stereo, original synchronized effects")
