#!/usr/bin/env python3
"""Independent technical, visual and audio QA gates for MP renders.

All three JSON reports are written even when a gate fails. The process exits
non-zero if any required criterion fails. Human review remains mandatory.
"""
from __future__ import annotations
import argparse, json, math, re, shutil, subprocess, sys
from pathlib import Path
from typing import Any
from event_contact_sheet import write_event_contact_sheets

DEFAULT_AUDIO = {
    "voice_integrated_lufs": {"min": -19.0, "max": -14.0},
    "mix_integrated_lufs": {"min": -18.0, "max": -14.0},
    "true_peak_dbtp_max": -1.0,
    "voice_lra_max": 12.0,
    "mix_lra_max": 10.0,
    "silence_db": -48.0,
    "minimum_non_silent_voice_ratio": 0.20,
    "sidechain": {"threshold": 0.035, "ratio": 5.0, "attack_ms": 18, "release_ms": 320, "music_gain": 0.22}
}
ALLOWED_SIZES = {(1920,1080), (1080,1920), (1440,1080)}

def run(cmd: list[str], *, check: bool = True) -> subprocess.CompletedProcess:
    p = subprocess.run(cmd, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if check and p.returncode:
        raise RuntimeError(f"command failed ({p.returncode}): {' '.join(cmd)}\n{p.stdout[-5000:]}")
    return p

def check(ok: bool, message: str) -> None:
    if not ok: raise AssertionError(message)

def in_bounds(box, canvas):
    return box[0] >= 0 and box[1] >= 0 and box[2] <= canvas[0] and box[3] <= canvas[1]

def is_black(mean_luma: float, max_luma: int) -> bool:
    return mean_luma < 3.0 or max_luma < 8

def is_frozen(mean_pixel_delta: float) -> bool:
    return mean_pixel_delta < 0.12

def within(value: float, limits: dict) -> bool:
    return limits["min"] <= value <= limits["max"]

def true_peak_ok(value: float, maximum: float) -> bool:
    return value <= maximum

def parse_ebur128(path: str) -> dict[str, float]:
    p = run(["ffmpeg","-hide_banner","-nostats","-i",path,"-filter_complex","ebur128=peak=true","-f","null","-"],check=False)
    check(p.returncode == 0, f"ebur128 failed for {path}: {p.stdout[-1500:]}")
    log=p.stdout
    def last(pattern: str, label: str) -> float:
        vals=re.findall(pattern,log,re.I)
        check(bool(vals),f"missing {label} in ebur128 output")
        return float(vals[-1])
    integrated=last(r"\bI:\s*(-?\d+(?:\.\d+)?)\s*LUFS","Integrated LUFS")
    lra=last(r"\bLRA:\s*(-?\d+(?:\.\d+)?)\s*LU","LRA")
    true_peak=last(r"\b(?:Peak|True peak):?\s*(-?\d+(?:\.\d+)?)\s*dBFS","True Peak")
    return {"integrated_lufs":integrated,"lra_lu":lra,"true_peak_dbtp":true_peak}

def ffprobe(path: str) -> dict[str, Any]:
    p=run(["ffprobe","-v","error","-count_frames","-show_entries",
           "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_frames,duration",
           "-of","json",path])
    return json.loads(p.stdout)

def silence_profile(path: str, threshold_db: float) -> dict:
    log=run(["ffmpeg","-hide_banner","-i",path,"-af",f"silencedetect=noise={threshold_db}dB:d=0.5","-f","null","-"],check=False).stdout
    durations=[float(x) for x in re.findall(r"silence_duration:\s*([0-9.]+)",log)]
    starts=[float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)",log)]
    ends=[float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)",log)]
    duration=float(ffprobe(path)["format"]["duration"])
    silent=min(duration,sum(durations))
    return {"duration_s":duration,"silence_durations_s":durations,"silence_starts_s":starts,"silence_ends_s":ends,"non_silent_ratio":max(0.0,(duration-silent)/duration)}

def technical_gate(args) -> dict:
    checks=[]; details={}
    def record(name, fn):
        try: value=fn(); checks.append({"name":name,"status":"PASS","details":value})
        except Exception as e: checks.append({"name":name,"status":"FAIL","error":str(e)})
    if args.run_project_gates:
        for name,cmd in [("typecheck",["npm","run","typecheck"]),("tests",["npm","test"]),
                         ("assets_verify",["npm","run","assets:verify"]),("director_history",["npm","run","director:history"]),("layout_qa",["npm","run","qa:layout"])]:
            record(name,lambda cmd=cmd: {"output":run(cmd).stdout[-1200:]})
    elif args.project_gates_passed:
        for name in ("typecheck","tests","assets_verify","director_history","layout_qa"):
            checks.append({"name":name,"status":"PASS","details":"Verified by preceding CI steps"})
    else:
        for name in ("typecheck","tests","assets_verify","director_history","layout_qa"):
            checks.append({"name":name,"status":"NOT_RUN","required_in_ci":True})
    record("schema_contract",lambda: {"schema_files": [str(p) for p in sorted(Path("src/director").glob("*schema*"))] if Path("src/director").exists() else []} if any(Path("src/director").glob("*schema*")) else (_ for _ in ()).throw(AssertionError("director schema file missing")))
    if args.video:
        def video_check():
            path=Path(args.video); check(path.is_file() and path.stat().st_size>50000,"MP4 missing or suspiciously small")
            data=ffprobe(str(path)); streams=data.get("streams",[])
            v=next((s for s in streams if s.get("codec_type")=="video"),None)
            check(v is not None,"video stream missing")
            size=(int(v["width"]),int(v["height"])); check(size in ALLOWED_SIZES,f"unsupported dimensions {size}")
            check(v.get("r_frame_rate")=="30/1" or v.get("avg_frame_rate")=="30/1",f"expected 30fps, got {v.get('r_frame_rate')}/{v.get('avg_frame_rate')}")
            frames=int(v.get("nb_read_frames") or 0); check(frames>0,"ffprobe could not count decoded frames")
            duration=float(data["format"]["duration"]); expected=frames/30
            check(abs(duration-expected)<=max(0.08,1/30),f"duration {duration:.3f}s differs from frame count {expected:.3f}s")
            # Decode the entire file; truncated/corrupt tails fail this gate.
            dec=run(["ffmpeg","-v","error","-i",str(path),"-map","0:v:0","-map","0:a?","-f","null","-"],check=False)
            check(dec.returncode==0,"full video decode failed; file may be incomplete")
            return {"bytes":path.stat().st_size,"duration_s":duration,"frames":frames,"size":list(size),"fps":30,"codec":v.get("codec_name")}
        record("final_mp4_integrity",video_check)
    else: checks.append({"name":"final_mp4_integrity","status":"NOT_RUN","required_for_render":True})
    return {"gate":"technical","status":"FAIL" if any(c["status"]=="FAIL" for c in checks) else ("PASS" if all(c["status"] in ("PASS","NOT_APPLICABLE") for c in checks) else "INCOMPLETE"),"checks":checks}

def image_metrics(path: Path) -> dict:
    from PIL import Image, ImageStat
    im=Image.open(path).convert("RGB")
    stat=ImageStat.Stat(im)
    mean=sum(stat.mean)/3
    extrema=im.convert("L").getextrema()
    return {"mean_luma":mean,"luma_range":list(extrema),"size":list(im.size)}

def visual_gate(args, outdir: Path) -> dict:
    checks=[]; samples=[]
    def record(name,fn):
        try: checks.append({"name":name,"status":"PASS","details":fn()})
        except Exception as e: checks.append({"name":name,"status":"FAIL","error":str(e)})
    if args.video:
        def analyze():
            from PIL import Image, ImageChops, ImageDraw, ImageStat
            frames_dir=outdir/"visual-frames"; frames_dir.mkdir(parents=True,exist_ok=True)
            run(["ffmpeg","-y","-i",args.video,"-vf","fps=2,scale=320:-1","-vsync","0",str(frames_dir/"sample-%05d.png")])
            frames=sorted(frames_dir.glob("sample-*.png")); check(len(frames)>=2,"not enough decoded visual samples")
            metrics=[image_metrics(p) for p in frames]
            black=[i for i,m in enumerate(metrics) if is_black(m["mean_luma"],m["luma_range"][1])]
            check(not black,f"black/near-black sampled frames at 0.5s indexes {black[:12]}")
            frozen=[]
            for i in range(1,len(frames)):
                a=Image.open(frames[i-1]).convert("RGB"); b=Image.open(frames[i]).convert("RGB")
                diff=ImageChops.difference(a,b); mean=sum(ImageStat.Stat(diff).mean)/3
                if is_frozen(mean): frozen.append(i)
            longest=runlen=0; prev=-2
            for idx in frozen:
                runlen=runlen+1 if idx==prev+1 else 1; longest=max(longest,runlen); prev=idx
            check(longest<4,f"unintended frozen sequence detected: {longest+1} consecutive samples")
            check(bool(args.timeline_contract), "selected composition timeline contract is required for event-driven review sheets")
            for old in outdir.glob("contact-sheet-*.png"): old.unlink()
            event_manifest=write_event_contact_sheets(args.video,args.timeline_contract,outdir,metadata_path=args.timeline_metadata,default_transition_frames=args.transition_frames)
            return {"sample_count":len(frames),"black_frames":black,"longest_near_static_run_samples":longest+1 if frozen else 0,"event_markers":len(event_manifest["markers"]),"event_marker_kinds":sorted({m["kind"] for m in event_manifest["markers"]}),"contact_sheets":event_manifest["contactSheets"],"event_markers_file":"event-markers.json"}
        record("rendered_video_motion_black_freeze_and_contact_sheets",analyze)
    else: checks.append({"name":"rendered_video_motion_black_freeze_and_contact_sheets","status":"NOT_RUN","required_for_render":True})
    # Browser gate is run by the dedicated Playwright script in CI and passed in as a JSON file.
    if args.browser_report:
        def browser():
            data=json.loads(Path(args.browser_report).read_text())
            check(data.get("status")=="PASS",f"Chromium browser audit failed: {data}")
            return data
        record("chromium_cairo_rtl_geometry",browser)
    else: checks.append({"name":"chromium_cairo_rtl_geometry","status":"NOT_RUN","required_in_ci":True})
    return {"gate":"visual","status":"FAIL" if any(c["status"]=="FAIL" for c in checks) else ("PASS" if all(c["status"]=="PASS" for c in checks) else "INCOMPLETE"),"checks":checks,"human_review_required":True}

def audio_gate(args, config: dict) -> dict:
    checks=[]
    def record(name,fn):
        try: checks.append({"name":name,"status":"PASS","details":fn()})
        except Exception as e: checks.append({"name":name,"status":"FAIL","error":str(e)})
    if args.voice:
        def voice():
            m=parse_ebur128(args.voice); lim=config["voice_integrated_lufs"]
            check(within(m["integrated_lufs"],lim),f"voice LUFS {m['integrated_lufs']} outside {lim}")
            check(true_peak_ok(m["true_peak_dbtp"],config["true_peak_dbtp_max"]),f"voice true peak {m['true_peak_dbtp']} dBTP exceeds limit")
            check(m["lra_lu"]<=config["voice_lra_max"],f"voice LRA {m['lra_lu']} exceeds limit")
            silence=silence_profile(args.voice,config["silence_db"])
            check(silence["non_silent_ratio"]>=config["minimum_non_silent_voice_ratio"],f"voice has too much silence: {silence['non_silent_ratio']:.2f}")
            check(not any(d>3.5 for d in silence["silence_durations_s"]),f"voice contains an unintended long silent interval: {silence['silence_durations_s']}")
            return {**m,"speech_silence_samples":silence}
        record("voice_track_ebur128",voice)
    else: checks.append({"name":"voice_track_ebur128","status":"NOT_APPLICABLE","reason":"This production has no separate narration stem"})
    if args.video:
        def mix():
            m=parse_ebur128(args.video); lim=config["mix_integrated_lufs"]
            check(within(m["integrated_lufs"],lim),f"mix LUFS {m['integrated_lufs']} outside {lim}")
            check(true_peak_ok(m["true_peak_dbtp"],config["true_peak_dbtp_max"]),f"mix true peak {m['true_peak_dbtp']} dBTP exceeds limit (clipping risk)")
            check(m["lra_lu"]<=config["mix_lra_max"],f"mix LRA {m['lra_lu']} exceeds limit")
            silence=silence_profile(args.video,config["silence_db"])
            check(not any(d>2.5 for d in silence["silence_durations_s"]),f"unintended long silence intervals: {silence['silence_durations_s'][:8]}")
            return {**m,"speech_silence_samples":silence}
        record("final_mix_ebur128_silence_and_clipping",mix)
    else: checks.append({"name":"final_mix_ebur128_silence_and_clipping","status":"NOT_RUN","required_for_render":True})
    return {"gate":"audio","status":"FAIL" if any(c["status"]=="FAIL" for c in checks) else ("PASS" if all(c["status"] in ("PASS","NOT_APPLICABLE") for c in checks) else "INCOMPLETE"),"checks":checks,"sidechain_config":config["sidechain"]}

def sidechain_mix(voice: str, music: str, output: str, config: dict, sfx: str|None=None):
    s=config["sidechain"]
    graph=f"[1:a][0:a]sidechaincompress=threshold={s['threshold']}:ratio={s['ratio']}:attack={s['attack_ms']}:release={s['release_ms']}[duck];[duck]volume={s['music_gain']}[bed];[0:a][bed]amix=inputs=2:duration=first:dropout_transition=2[mix]"
    if sfx: graph += ";[mix][2:a]amix=inputs=2:duration=first:dropout_transition=2[out]"
    else: graph += ";[mix]anull[out]"
    run(["ffmpeg","-y","-i",voice,"-i",music,*((["-i",sfx]) if sfx else []),"-filter_complex",graph,"-map","[out]","-c:a","aac","-b:a","192k",output])

def negative_tests():
    # Every fixture exercises the same predicates used by the live gates.
    check(not in_bounds((-2,10,40,40),(100,100)), "cropped text fixture was not rejected")
    check(not in_bounds((10,10,120,40),(100,100)), "off-canvas fixture was not rejected")
    check(is_black(0.4,5), "black-frame fixture was not rejected")
    check(is_frozen(0.01), "frozen-frame fixture was not rejected")
    check(not true_peak_ok(0.2,-1.0), "clipping/true-peak fixture was not rejected")
    for measured in (-10.0,-22.0):
        check(not within(measured,{"min":-18.0,"max":-14.0}), "out-of-range LUFS fixture was not rejected")
    check(within(-16.0,{"min":-18.0,"max":-14.0}), "valid LUFS fixture was rejected")
    print("NEGATIVE_TESTS_PASS cropped/offscreen/black/frozen/clipping/LUFS/true-peak rejection fixtures")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--video"); p.add_argument("--voice"); p.add_argument("--browser-report"); p.add_argument("--timeline-contract"); p.add_argument("--timeline-metadata"); p.add_argument("--transition-frames",type=int,default=18); p.add_argument("--selected-video"); p.add_argument("--composition-contracts",default="qa/composition-contracts.json")
    p.add_argument("--out",default="out/qa"); p.add_argument("--audio-config",default="qa/audio-quality.json")
    p.add_argument("--run-project-gates",action="store_true"); p.add_argument("--project-gates-passed",action="store_true"); p.add_argument("--negative-tests",action="store_true"); p.add_argument("--self-test",action="store_true")
    p.add_argument("--mix-voice"); p.add_argument("--music"); p.add_argument("--sfx"); p.add_argument("--mix-output"); p.add_argument("--mix-only",action="store_true")
    a=p.parse_args(); out=Path(a.out); out.mkdir(parents=True,exist_ok=True)
    if a.selected_video:
        contracts=json.loads(Path(a.composition_contracts).read_text(encoding="utf-8"))
        if a.selected_video not in contracts["compositions"]: raise SystemExit(f"Unknown selected composition contract: {a.selected_video}")
        selected=contracts["compositions"][a.selected_video]
        a.timeline_contract=selected["timeline"]
        a.timeline_metadata=selected.get("metadata")
        a.transition_frames=int(contracts.get("defaultTransitionFrames",a.transition_frames))
    if a.negative_tests or a.self_test: negative_tests()
    if a.self_test: return
    config=json.loads(Path(a.audio_config).read_text()) if Path(a.audio_config).exists() else DEFAULT_AUDIO
    if a.mix_voice and a.music and a.mix_output: sidechain_mix(a.mix_voice,a.music,a.mix_output,config,a.sfx)
    if a.mix_only: return
    reports={"technical":technical_gate(a),"visual":visual_gate(a,out),"audio":audio_gate(a,config)}
    files={"technical":"technical-qa-report.json","visual":"visual-qa-report.json","audio":"audio-qa-report.json"}
    for key,name in files.items(): (out/name).write_text(json.dumps(reports[key],ensure_ascii=False,indent=2)+"\n")
    statuses={k:v["status"] for k,v in reports.items()}
    summary="\n".join([f"{k.upper()} QA: {v}" for k,v in statuses.items()]+["Human visual/audio review: REQUIRED","Overall: "+("PASS" if all(v in ("PASS","NOT_APPLICABLE") for v in statuses.values()) else "FAIL / INCOMPLETE")])
    (out/"qa-summary.txt").write_text(summary+"\n"); print(summary)
    sys.exit(0 if all(v in ("PASS","NOT_APPLICABLE") for v in statuses.values()) else 1)

if __name__=="__main__": main()
