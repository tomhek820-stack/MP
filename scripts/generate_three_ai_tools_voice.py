#!/usr/bin/env python3
import asyncio,json,subprocess
from pathlib import Path
import numpy as np,soundfile as sf,edge_tts
ROOT=Path("projects/three-ai-tools");OUT=Path("out/three-ai-tools/voice");FPS=30;SR=48000
async def main():
 data=json.loads((ROOT/"narration.json").read_text(encoding="utf-8"));scenes=json.loads((ROOT/"scenes.json").read_text(encoding="utf-8"))
 OUT.mkdir(parents=True,exist_ok=True);parts=[]
 for i,scene in enumerate(data["scenes"]):
  spec=next(s for s in scenes["scenes"] if s["id"]==scene["id"]);target=spec["durationFrames"]/FPS
  mp3=OUT/(scene["id"]+".mp3");wav=OUT/(scene["id"]+".wav")
  await edge_tts.Communicate(scene["text"],"ar-SA-HamedNeural",rate="+8%",pitch="-2Hz",volume="+0%").save(str(mp3))
  duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(mp3)],text=True).strip())
  filters=[]
  if duration>target-.08: filters.append("atempo="+str(min(1.35,duration/(target-.08))))
  filters += ["apad=pad_dur="+str(target),"atrim=0:"+str(target)]
  subprocess.run(["ffmpeg","-y","-i",str(mp3),"-af",",".join(filters),"-ar",str(SR),"-ac","1","-c:a","pcm_s16le",str(wav)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  x,sr=sf.read(wav,dtype="float32");assert sr==SR and len(x)==round(target*SR),(scene["id"],len(x),target)
  parts.append(x);print("VOICE_SCENE_OK",scene["id"],"source",round(duration,2),"target",round(target,2))
  gaps=scenes.get("gapFramesBetween",[])
  if i<len(data["scenes"])-1: parts.append(np.zeros(round((gaps[i] if i<len(gaps) else 0)*SR/FPS),dtype=np.float32))
 combined=np.concatenate(parts);raw=OUT/"voice-raw.wav";sf.write(raw,combined,SR,subtype="PCM_16")
 subprocess.run(["ffmpeg","-y","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=8","-ar",str(SR),"-c:a","libmp3lame","-b:a","192k","public/voiceover.mp3"],check=True)
 expected=(sum(s["durationFrames"] for s in scenes["scenes"])+sum(scenes.get("gapFramesBetween",[])))/FPS
 assert abs(len(combined)/SR-expected)<.04,(len(combined)/SR,expected)
 print("ARABIC_VOICE_OK",round(len(combined)/SR,3),"seconds","target -16 LUFS")
asyncio.run(main())
