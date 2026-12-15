#!/usr/bin/env python3
"""Create short synthetic media fixtures for QA gates; never a production render."""
import argparse, subprocess
from pathlib import Path

def run(args):
    subprocess.run(args,check=True)

def encode_video(source, audio, output):
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i",source,"-i",str(audio),
         "-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","ultrafast","-crf","28",
         "-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",str(output)])

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--negative",action="store_true")
    args=p.parse_args()
    out=Path("out/qa-fixture"); out.mkdir(parents=True,exist_ok=True)
    voice=out/"voice.wav"
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=4",
         "-af","loudnorm=I=-16:TP=-1.5:LRA=8","-ar","48000","-ac","2",str(voice)])
    video=out/"fixture.mp4"
    encode_video("testsrc2=size=1080x1920:rate=30:duration=4",voice,video)
    print(f"QA_FIXTURE_READY video={video} voice={voice} frames=120 duration=4s")
    if not args.negative: return
    encode_video("color=c=black:size=1080x1920:rate=30:duration=4",voice,out/"black.mp4")
    encode_video("color=c=red:size=1080x1920:rate=30:duration=4",voice,out/"frozen.mp4")
    clipped=out/"clipped.wav"; quiet=out/"quiet.wav"
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=4",
         "-af","volume=20dB","-ar","48000","-ac","2",str(clipped)])
    run(["ffmpeg","-y","-hide_banner","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=4",
         "-af","volume=-10dB","-ar","48000","-ac","2",str(quiet)])
    encode_video("testsrc2=size=1080x1920:rate=30:duration=4",clipped,out/"clipping.mp4")
    encode_video("testsrc2=size=1080x1920:rate=30:duration=4",quiet,out/"quiet.mp4")
    print("QA_NEGATIVE_FIXTURES_READY black frozen clipping quiet-lufs")
if __name__=="__main__": main()
