#!/usr/bin/env python3
import argparse,json,os,subprocess,time,re
from pathlib import Path
import numpy as np,soundfile as sf,sherpa_onnx
MODEL=Path("build/supertonic"); OUT=Path("out/three-ai-tools"); SID=int(os.getenv("SUPERTONIC_SID","5"))
def make_tts():
 c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
 duration_predictor=str(MODEL/"duration_predictor.int8.onnx"),text_encoder=str(MODEL/"text_encoder.int8.onnx"),
 vector_estimator=str(MODEL/"vector_estimator.int8.onnx"),vocoder=str(MODEL/"vocoder.int8.onnx"),
 tts_json=str(MODEL/"tts.json"),unicode_indexer=str(MODEL/"unicode_indexer.bin"),voice_style=str(MODEL/"voice.bin")),
 debug=False,num_threads=2,provider="cpu"))
 if not c.validate(): raise RuntimeError("Invalid Supertonic model configuration")
 return sherpa_onnx.OfflineTts(c)
def generate(tts,text,path):
 g=sherpa_onnx.GenerationConfig();g.sid=SID;g.num_steps=8;g.speed=1.0;g.extra["lang"]="ar"
 t=time.time();a=tts.generate(text,g);x=np.asarray(a.samples,dtype=np.float32)
 if not len(x) or not np.isfinite(x).all() or np.max(np.abs(x))<1e-5: raise RuntimeError("Empty, silent or invalid generated speech")
 sf.write(str(path),x,a.sample_rate,subtype="PCM_16");d=len(x)/a.sample_rate
 print(f"TTS_OK {path} duration={d:.3f}s elapsed={time.time()-t:.2f}s");return d
def main():
 p=argparse.ArgumentParser();p.add_argument("--mode",choices=["sample","full"],required=True);a=p.parse_args()
 data=json.loads(Path("projects/three-ai-tools/narration.json").read_text(encoding="utf-8"));OUT.mkdir(parents=True,exist_ok=True);tts=make_tts()
 if a.mode=="sample":
  d=generate(tts,data["sample"],OUT/"voice-sample.wav")
  assert .7<=d<=12,f"Unexpected sample length {d}"
  print("SUPERTONIC_ARABIC_SAMPLE_PASS");return
 records=[]
 for s in data["scenes"]:
  d=generate(tts,s["text"],OUT/("voice-"+s["id"]+".wav"));records.append({**s,"file":"voice-"+s["id"]+".wav","durationSeconds":d})
 gap=.18;cursor=0.;manifest={"fps":30,"gapSeconds":gap,"scenes":[]}
 for s in records:
  start=cursor;end=start+s["durationSeconds"]
  manifest["scenes"].append({**s,"startSeconds":round(start,6),"endSeconds":round(end,6),"startFrame":round(start*30),"endFrame":round(end*30)})
  cursor=end+gap
 manifest["totalSeconds"]=round(cursor-gap,6);manifest["totalFrames"]=int(np.ceil(manifest["totalSeconds"]*30))
 (OUT/"voice-timing.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
 # Emit a compile-time TypeScript module: Remotion's browser bundle must not import node:fs.
 Path("src/three-ai-tools-timing.ts").write_text(
  "export const voiceTiming = "+json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+" as const;\\n",
  encoding="utf-8")

 args=[]
 for s in records: args+=["-i",str(OUT/s["file"])]
 filters=[];parts=[]
 for i in range(len(records)):
  parts.append(f"[{i}:a]")
  if i<len(records)-1:
   filters.append(f"anullsrc=r=24000:cl=mono:d={gap}[z{i}]");parts.append(f"[z{i}]")
 filters.append("".join(parts)+f"concat=n={len(parts)}:v=0:a=1[out]")
 subprocess.run(["ffmpeg","-y",*args,"-filter_complex",";".join(filters),"-map","[out]",str(OUT/"voice-raw.wav")],check=True)
 result=subprocess.run(["ffmpeg","-hide_banner","-i",str(OUT/"voice-raw.wav"),"-af","loudnorm=I=-14:TP=-1:LRA=7:print_format=json","-f","null","-"],text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,check=True).stdout
 blocks=re.findall(r'\{\s*"input_i".*?\}',result,re.S)
 if not blocks: raise RuntimeError("Loudness measurement failed")
 stats=json.loads(blocks[-1]);filt=f"loudnorm=I=-14:TP=-1:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
 subprocess.run(["ffmpeg","-y","-i",str(OUT/"voice-raw.wav"),"-af",filt,"-ar","48000","-c:a","pcm_s16le",str(OUT/"voice.wav")],check=True)
 def stamp(x):
  n=round(x*1000);h,n=divmod(n,3600000);m,n=divmod(n,60000);s,n=divmod(n,1000);return f"{h:02}:{m:02}:{s:02},{n:03}"
 lines=[]
 for i,s in enumerate(manifest["scenes"],1):lines += [str(i),stamp(s["startSeconds"])+" --> "+stamp(s["endSeconds"]),s["text"],""]
 (OUT/"subtitles.srt").write_text("\n".join(lines),encoding="utf-8")
 print(json.dumps({"duration":manifest["totalSeconds"],"frames":manifest["totalFrames"],"inputLUFS":stats["input_i"],"targetLUFS":-14,"truePeakLimit":-1},ensure_ascii=False))
if __name__=="__main__":main()
