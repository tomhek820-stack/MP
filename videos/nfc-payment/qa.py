#!/usr/bin/env python3
import json, subprocess, sys
from pathlib import Path
video=Path("out/nfc-payment.mp4")
meta=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(video)]))
v=next(s for s in meta["streams"] if s["codec_type"]=="video")
a=next(s for s in meta["streams"] if s["codec_type"]=="audio")
duration=float(meta["format"]["duration"])
checks={"codec":v["codec_name"]=="h264","dimensions":(int(v["width"]),int(v["height"]))==(1080,1920),"fps":v["r_frame_rate"]=="30/1","pixel_format":v["pix_fmt"]=="yuv420p","duration":abs(duration-40)<.15,"audio":a["codec_name"]=="aac"}
for k,val in checks.items(): print(("PASS" if val else "FAIL"),k,val)
if not all(checks.values()): raise SystemExit(1)
# One frame per second: 40-frame contact sheet, four columns by ten rows.
subprocess.run(["ffmpeg","-y","-v","error","-i",str(video),"-vf","fps=1,scale=270:480,tile=4x10","-frames:v","1","out/nfc-payment-contact-sheet.jpg"],check=True)
subprocess.run(["ffmpeg","-y","-v","error","-ss","00:00:03","-i",str(video),"-frames:v","1","out/nfc-payment-cover.jpg"],check=True)
print("PASS contact sheet: 40 samples at 1 fps")
print("PASS cover frame: 00:00:03")
