#!/usr/bin/env python3
import json, re, subprocess
from pathlib import Path
video=Path("out/nfc-payment.mp4")
probe=subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",str(video)],text=True)
meta=json.loads(probe)
v=next(s for s in meta["streams"] if s["codec_type"]=="video")
a=next(s for s in meta["streams"] if s["codec_type"]=="audio")
duration=float(meta["format"]["duration"])
checks={
 "codec":v["codec_name"]=="h264",
 "dimensions":(int(v["width"]),int(v["height"]))==(1080,1920),
 "fps":v["r_frame_rate"]=="30/1",
 "pixel_format":v["pix_fmt"]=="yuv420p",
 "frames":int(v["nb_read_frames"])==1200,
 "duration":abs(duration-40)<.15,
 "audio":a["codec_name"]=="aac" and int(a["sample_rate"])==48000 and int(a["channels"])==1,
 "file_size":int(meta["format"]["size"])>500000
}
for k,val in checks.items(): print(("PASS" if val else "FAIL"),k,val)
if not all(checks.values()): raise SystemExit(1)
# Strict visual black-frame gate. Any detected black interval fails production.
black=subprocess.run(["ffmpeg","-hide_banner","-i",str(video),"-vf","blackdetect=d=0.001:pix_th=0.10","-an","-f","null","-"],capture_output=True,text=True)
black_events=re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+) black_duration:([0-9.]+)",black.stderr)
if black_events:
    for start,end,dur in black_events: print("BLACK_FRAME_INTERVAL",start,end,dur)
    raise SystemExit(f"FAIL blackdetect: {len(black_events)} black interval(s) found")
print("PASS blackdetect: no black frames detected")
measurement=subprocess.run(["ffmpeg","-hide_banner","-i",str(video),"-af","loudnorm=I=-16:TP=-1.5:LRA=8:print_format=json","-f","null","-"],capture_output=True,text=True)
match=re.search(r'\{\s*"input_i".*?\}',measurement.stderr,re.S)
if not match: raise SystemExit("FAIL loudness measurement: no loudnorm JSON found")
integrated=float(json.loads(match.group())["input_i"])
print("FINAL_INTEGRATED_LUFS",integrated)
if not -18 <= integrated <= -14: raise SystemExit(f"FAIL loudness outside -18..-14 LUFS: {integrated}")
if not integrated < 0: raise SystemExit("FAIL silent audio: integrated loudness is invalid")
silence=subprocess.run(["ffmpeg","-hide_banner","-i",str(video),"-af","silencedetect=noise=-48dB:d=2.0","-f","null","-"],capture_output=True,text=True)
if "silence_start" in silence.stderr:
    print("WARN audio contains a >2s quiet interval; review SFX pacing")
else:
    print("PASS no >2s digital silence")
subprocess.run(["ffmpeg","-y","-v","error","-i",str(video),"-vf","fps=1,scale=270:480,tile=4x10","-frames:v","1","out/nfc-payment-contact-sheet.jpg"],check=True)
subprocess.run(["ffmpeg","-y","-v","error","-ss","00:00:03","-i",str(video),"-frames:v","1","out/nfc-payment-cover.jpg"],check=True)
print("PASS contact sheet: one frame per second, 40 samples")
print("PASS cover frame: 00:00:03")
freeze=subprocess.run(["ffmpeg","-hide_banner","-i",str(video),"-vf","freezedetect=n=-58dB:d=2.0","-an","-f","null","-"],capture_output=True,text=True)
if "freeze_start" in freeze.stderr:
    print("WARN potential >2s frozen visual interval; inspect contact sheet")
else:
    print("PASS no detected >2s frozen interval")
