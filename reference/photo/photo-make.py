"""Builds the 38s video from photo-scene.html. Needs: numpy, playwright (chromium), ffmpeg, DejaVu fonts."""
import subprocess, pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"; OUT.mkdir(exist_ok=True)
import numpy as np,wave
SR=44100;a=np.zeros(SR*38);rng=np.random.default_rng(3)
def add(at,s,g):
    i=int(at*SR);n=min(len(s),len(a)-i);a[i:i+n]+=g*s[:n]
def tt(d):return np.arange(int(SR*d))/SR
def pop(f):x=tt(.15);return np.sin(2*np.pi*(f+900*x)*x)*np.exp(-x*30)
def whoosh():x=tt(.55);n=np.convolve(rng.standard_normal(len(x)),np.ones(14)/14,'same');return n*np.sin(np.pi*x/.55)**3*2.5
def click():x=tt(.05);return rng.standard_normal(len(x))*np.exp(-x*160)
def chime(f):x=tt(.9);return (np.sin(2*np.pi*f*x)+.4*np.sin(3*np.pi*f*x))*np.exp(-x*5)
for s in (.05,5.8,12.3,17.8,25.3,31.8):add(s,whoosh(),.4)
for s,f in [(2.9,400),(3.6,900),(6.6,500),(7.3,620),(8.2,760),(12.7,480),(14.1,560),(18.9,440),(20.6,520),(34.6,650),(35.1,800)]:add(s,pop(f),.4)
for s in (18.6,20.1,22.1,26.1,27.1,28.1,29.1):add(s,click(),.45)
for s,f in [(9.2,660),(23,784),(23.12,1175),(34.6,880)]:add(s,chime(f),.25)
# soft pad bed
t=tt(38);pad=sum(np.sin(2*np.pi*f*t) for f in (110,164.8,220))*(.5+.5*np.sin(2*np.pi*.12*t))
a+=.018*pad*np.clip(np.minimum(t,38-t),0,1)
a=np.clip(a/np.max(np.abs(a))*.9,-1,1)
with wave.open(str(OUT/'sfx.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype('<i2').tobytes())

ff = subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',str(OUT/'sfx.wav'),
 '-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',
 '-shortest','-movflags','+faststart',str(OUT/'photo-location.mp4')], stdin=subprocess.PIPE)
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page(viewport={'width':1080,'height':1920}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto((HERE/'photo-scene.html').as_uri())
    for i in range(38*30):
        pg.evaluate(f'render({i/30})')
        if errs: raise SystemExit(errs[0])
        ff.stdin.write(pg.screenshot(type='jpeg', quality=90))
    br.close()
ff.stdin.close()
if ff.wait(): raise SystemExit('ffmpeg failed')
