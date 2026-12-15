#!/usr/bin/env python3
import json,subprocess,sys,re
from pathlib import Path
def require(ok,msg):
 if not ok:raise AssertionError(msg)
def typography(source):
 titles=[int(x) for x in re.findall(r"fontSize\s*:\s*(\d+)",source)]
 bodies=[int(x) for x in re.findall(r"size\s*=\s*(\d+)",source)]
 require(bool(titles),"no explicit title font size found");require(bool(bodies),"no body font size contract found")
 return min(titles),min(bodies)
def validate_metrics(m):
 require(m["audio_stream"],"audio stream missing");require(m["audio_rms"]>=.001,f"audio is silent: RMS={m['audio_rms']:.6f}")
 require(m["title_min_px"]>=80,f"title font too small: {m['title_min_px']}px");require(m["body_min_px"]>=44,f"body font too small: {m['body_min_px']}px")
 require(m["max_freeze_seconds"]<=2.0,f"unintended freeze exceeds 2s: {m['max_freeze_seconds']}s")
def self_test():
 base={"audio_stream":True,"audio_rms":.08,"title_min_px":82,"body_min_px":46,"max_freeze_seconds":.5};validate_metrics(base)
 for label,patch in [("silent audio",{"audio_rms":0}),("small title",{"title_min_px":65}),("small body",{"body_min_px":30}),("freeze >2s",{"max_freeze_seconds":2.01})]:
  try:validate_metrics({**base,**patch})
  except AssertionError:print("EXPECTED_REJECTION",label)
  else:raise AssertionError("QA failed to reject "+label)
 legacy='fontSize:65,fontWeight:900; fontSize:30'
 try:
  title,body=typography(legacy);validate_metrics({**base,"title_min_px":title,"body_min_px":body})
 except AssertionError:print("EXPECTED_REJECTION legacy current BlueSky typography (65px/30px)")
 else:raise AssertionError("QA failed to reject legacy BlueSky typography")
 print("BLUE_SKY_QA_SELF_TEST_PASS: silent, tiny title/body, >2s freeze, and legacy version rejected")
def main(path):
 source=Path("src/BlueSkyVideo.tsx").read_text()
 title_px,body_px=typography(source)
 d=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",path]));v=next(s for s in d["streams"] if s["codec_type"]=="video");a=next((s for s in d["streams"] if s["codec_type"]=="audio"),None)
 require(a is not None,"audio stream missing")
 out=subprocess.check_output(["ffmpeg","-hide_banner","-i",path,"-vn","-af","volumedetect","-f","null","-"],stderr=subprocess.STDOUT,text=True)
 match=re.search(r"mean_volume:\s*(-?inf|[-\d.]+) dB",out);mean=-120 if not match or match.group(1)=="-inf" else float(match.group(1));rms=10**(mean/20)
 require((v["width"],v["height"],v["r_frame_rate"],v["pix_fmt"])==(1080,1920,"30/1","yuv420p"),"video format mismatch")
 require(abs(float(d["format"]["duration"])-15)<.1,"duration mismatch")
 Path("out").mkdir(exist_ok=True);subprocess.run(["ffmpeg","-y","-i",path,"-vf","fps=1,scale=96:170","out/bsqa-%02d.png"],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 from PIL import Image,ImageChops,ImageStat
 frames=sorted(Path("out").glob("bsqa-*.png"));require(len(frames)>=14,"insufficient motion samples");diffs=[]
 for x,y in zip(frames,frames[1:]):diffs.append(sum(ImageStat.Stat(ImageChops.difference(Image.open(x).convert("RGB"),Image.open(y).convert("RGB"))).mean)/3)
 run=longest=0
 for diff in diffs:
  if diff<.8:run+=1;longest=max(longest,run)
  else:run=0
 metrics={"audio_stream":True,"audio_rms":rms,"title_min_px":title_px,"body_min_px":body_px,"max_freeze_seconds":longest+1}
 validate_metrics(metrics);print("BLUE_SKY_QA_PASS",json.dumps(metrics))
if __name__=="__main__":
 if "--self-test" in sys.argv:self_test()
 else:main(sys.argv[1] if len(sys.argv)>1 else "out/blue-sky.mp4")
