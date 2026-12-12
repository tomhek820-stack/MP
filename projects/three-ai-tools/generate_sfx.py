#!/usr/bin/env python3
from pathlib import Path
import numpy as np,soundfile as sf
p=Path("public/three-ai-tools");p.mkdir(parents=True,exist_ok=True);sr=48000
def save(name,x):
 x=x/(np.max(np.abs(x)) or 1)*.22;sf.write(p/name,x.astype(np.float32),sr,subtype="PCM_16")
n=int(.075*sr);t=np.arange(n)/sr;save("sfx-click.wav",(np.sin(2*np.pi*1450*t)+.35*np.sin(2*np.pi*2300*t))*np.exp(-48*t))
n=int(.42*sr);t=np.arange(n)/sr;r=np.random.default_rng(20261212);noise=np.convolve(r.normal(size=n),np.ones(19)/19,"same");save("sfx-swipe.wav",noise*np.sin(np.pi*t/.42)**1.5)
n=int(.32*sr);t=np.arange(n)/sr;e=np.clip(t/.035,0,1)*np.clip((.32-t)/.09,0,1);save("sfx-appear.wav",e*(.65*np.sin(2*np.pi*660*t)+.35*np.sin(2*np.pi*990*t)))
print("ORIGINAL_SFX_GENERATED")
