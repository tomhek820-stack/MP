#!/usr/bin/env python3
"""Generate scene-timed Arabic narration and an original low-level music/SFX bed."""
import asyncio,json,subprocess
from pathlib import Path
import numpy as np,soundfile as sf,edge_tts
ROOT=Path("videos/ai-agent-workflow");OUT=Path("out/ai-agent-workflow");SR=48000
async def main():
 spec=json.loads((ROOT/"narration.json").read_text(encoding="utf-8"));OUT.mkdir(parents=True,exist_ok=True);parts=[]
 for scene in spec["scenes"]:
  mp3=OUT/(scene["id"]+".mp3");wav=OUT/(scene["id"]+".wav")
  await edge_tts.Communicate(scene["text"],spec["voice"],rate=spec["rate"],pitch=spec["pitch"],volume="+0%").save(str(mp3))
  duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(mp3)],text=True).strip())
  tempo=min(1.35,max(1.0,duration/5.82))
  filters=[f"atempo={tempo:.4f}","loudnorm=I=-16:TP=-2:LRA=8","apad=pad_dur=6","atrim=0:6"]
  subprocess.run(["ffmpeg","-y","-i",str(mp3),"-af",",".join(filters),"-ar",str(SR),"-ac","1","-c:a","pcm_s16le",str(wav)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  x,rate=sf.read(wav,dtype="float32")
  if rate!=SR or len(x)!=6*SR: raise RuntimeError("Bad voice segment "+scene["id"])
  parts.append(x)
 voice=np.concatenate(parts);sf.write(OUT/"voice-raw.wav",voice,SR,subtype="PCM_16")
 subprocess.run(["ffmpeg","-y","-i",str(OUT/"voice-raw.wav"),"-af","loudnorm=I=-16:TP=-1.5:LRA=8","-ar",str(SR),"-ac","1","-c:a","pcm_s16le",str(OUT/"voiceover.wav")],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 t=np.arange(len(voice),dtype=np.float64)/SR
 fade=np.minimum(1.0,np.minimum(t/1.2,(30-t)/1.8)).clip(0,1)
 bed=(.22*np.sin(2*np.pi*110*t)+.12*np.sin(2*np.pi*164.81*t)+.08*np.sin(2*np.pi*220*t))*(.45+.12*np.sin(2*np.pi*.22*t))*fade*.08
 # Soft original transition accents at scene boundaries; they remain under the voice.
 for at,freq in [(6,660),(12,880),(18,740),(24,990)]:
  start=int(at*SR);n=int(.24*SR);u=np.arange(n)/SR
  bed[start:start+n]+=(.012*np.sin(2*np.pi*freq*u)*np.exp(-u*18))
 sf.write(OUT/"music.wav",bed.astype(np.float32),SR,subtype="PCM_16")
 assert len(voice)==len(bed)==30*SR
 print("AUDIO_STEMS_OK duration=30s; voice normalized to -16 LUFS target; ducking delegated to production QA")
asyncio.run(main())
