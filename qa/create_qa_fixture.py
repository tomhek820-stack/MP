#!/usr/bin/env python3
"""Create a four-second synthetic QA fixture; this is not a production render."""
import subprocess
from pathlib import Path

def run(args):
    subprocess.run(args,check=True)

def main():
    out=Path("out/qa-fixture"); out.mkdir(parents=True,exist_ok=True)
    voice=out/"voice.wav"; video=out/"fixture.mp4"
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=4",
         "-af","loudnorm=I=-16:TP=-1.5:LRA=8","-ar","48000","-ac","2",str(voice)])
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i","testsrc2=size=1080x1920:rate=30:duration=4",
         "-i",str(voice),"-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","ultrafast",
         "-crf","28","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",str(video)])
    print(f"QA_FIXTURE_READY video={video} voice={voice} frames=120 duration=4s")
if __name__=="__main__": main()
