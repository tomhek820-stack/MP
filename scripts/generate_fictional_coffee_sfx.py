import math, random, struct, wave
from pathlib import Path
RATE=48000
samples=[0.0]*int(RATE*15)
random.seed(42)
def noise(start,end,amp,smooth=0.0,mode="pour"):
    a=int(start*RATE); b=min(len(samples),int(end*RATE)); state=0.0
    for i in range(a,b):
        t=(i-a)/max(1,b-a); fade=min(1,t*18,(1-t)*18); n=random.uniform(-1,1)
        if smooth:
            state=state*(1-smooth)+n*smooth; n=state
        modulation=.55+.45*math.sin(2*math.pi*18*t) if mode=="grind" else .7+.3*math.sin(2*math.pi*6*t)
        samples[i]+=n*amp*modulation*fade
def tone(start,duration,freq,amp,decay=5):
    a=int(start*RATE); b=min(len(samples),int((start+duration)*RATE))
    for i in range(a,b):
        t=(i-a)/RATE; env=math.exp(-decay*t)*min(1,t*80)
        samples[i]+=amp*env*(math.sin(2*math.pi*freq*t)+.25*math.sin(2*math.pi*freq*2.01*t))
noise(.35,2.35,.13,.16,"grind")
for t in (.65,1.1,1.62,2.04): tone(t,.12,155+random.randrange(90),.22,22)
noise(2.65,5.7,.23,.32,"grind")
noise(5.15,7.6,.07,.04,"pour")
noise(7.75,12.25,.17,.055,"pour")
for t in (7.8,8.2,9.0,10.4,11.6): tone(t,.16,420+random.randrange(180),.025,10)
tone(13.65,.9,660,.23,2.8); tone(13.82,1.05,990,.13,3.2); tone(14.05,.8,1320,.07,4)
peak=max(abs(x) for x in samples) or 1; scale=min(.86,.86/peak)
out=Path("out/fictional-coffee-sfx.wav"); out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),"wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,x*scale))*32767)) for x in samples))
print(f"Generated original 15s SFX at {RATE} Hz; peak={peak:.3f}")
