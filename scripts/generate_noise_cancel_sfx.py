import math, struct, wave
from pathlib import Path
RATE=48000
DURATION=30.0
samples=[0.0]*int(RATE*DURATION)
def tone(start,length,freq,gain,sweep=0):
    a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
    for i in range(max(0,n)):
        t=i/RATE; env=min(1,t/.015)*min(1,max(0,(length-t)/.05))
        samples[a+i]+=gain*env*math.sin(2*math.pi*(freq*t+.5*sweep*t*t))
def noise(start,length,gain,low=150,high=950):
    a=int(start*RATE); n=min(len(samples)-a,int(length*RATE))
    for i in range(max(0,n)):
        t=i/RATE; u=t/max(length,1e-6); env=math.sin(math.pi*u)**1.5
        f=low+(high-low)*u
        samples[a+i]+=gain*env*(math.sin(2*math.pi*f*t)+.42*math.sin(2*math.pi*f*1.71*t))
def impact(start,gain=.16):
    a=int(start*RATE); n=int(.24*RATE)
    for i in range(n):
        t=i/RATE; samples[a+i]+=gain*math.exp(-t*18)*math.sin(2*math.pi*(105-35*t)*t)
# Scene 1: layered environmental rumble and irregular distant texture.
noise(.25,1.3,.12,90,700); tone(1.8,.5,180,.10,-40); noise(3.0,1.4,.10,130,1050); impact(5.2,.13)
# Scene 2: microphone acquisition, scan ticks, clean confirmation.
for t in [6.35,7.0,7.65,8.3,8.95,9.6,10.25,10.9,11.55]:
    tone(t,.09,920,.075,-280)
noise(7.2,.8,.07,500,1500); tone(11.8,.55,740,.09,300)
# Scene 3: phase inversion, descending/ascending paired tones.
tone(12.25,.65,520,.11,220); tone(13.0,.65,520,.11,-220)
tone(14.0,.5,680,.09,-360); tone(15.1,.55,680,.09,360)
# Scene 4: two signals meet, short low impact then soft attenuation.
impact(18.3,.17); tone(19.0,.8,420,.10,-240); tone(20.0,.8,420,.08,240)
noise(21.5,.9,.06,900,250); tone(22.6,.65,880,.08,-200)
# Scene 5: calm resolve, restrained final chime.
tone(24.2,.7,620,.08,180); tone(25.1,.8,830,.075,120)
tone(27.0,.65,990,.07,-100); tone(28.25,1.1,660,.065,-60)
peak=max(abs(x) for x in samples) or 1
scale=.62/peak
out=Path("out/noise-cancel-sfx.wav"); out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
    buf=bytearray()
    for x in samples:
        q=max(-32767,min(32767,int(x*scale*32767))); buf.extend(struct.pack("<hh",q,q))
    w.writeframes(buf)
print(f"Generated {out}: {DURATION}s, {RATE}Hz stereo, synthesized original cues")
