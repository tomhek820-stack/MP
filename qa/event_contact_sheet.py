#!/usr/bin/env python3
"""Event-driven review frame extraction from the selected composition's timeline contract."""
from __future__ import annotations
import argparse, json, re, subprocess
from pathlib import Path

BRAND_RE = re.compile(r"(brand|logo|openai|claude|cursor|github|gemini|ollama|huggingface|remotion|channel|identity)", re.I)

def _read_contract(path: Path, metadata_path: Path | None = None) -> tuple[dict, int]:
    if path.suffix.lower() == ".md":
        raw = path.read_text(encoding="utf-8")
        scenes = []
        for i, match in enumerate(re.finditer(r"^\s*\d+\.\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)s\b", raw, re.M)):
            scenes.append({"id": f"markdown-scene-{i+1}", "start": float(match.group(1)), "end": float(match.group(2))})
        if not scenes:
            raise ValueError(f"No explicit scene time ranges found in {path}")
        meta = json.loads(metadata_path.read_text(encoding="utf-8")) if metadata_path else {}
        return {"fps": meta.get("fps", 30), "durationInFrames": meta.get("durationInFrames"), "durationSeconds": (meta.get("durationInFrames", 0) / meta.get("fps", 30)), "scenes": scenes}, int(meta.get("durationInFrames", 0))
    if path.suffix.lower() == ".ts":
        raw = path.read_text(encoding="utf-8")
        entries = re.findall(r'"name"\s*:\s*"([^"]+)"\s*,\s*"label"\s*:\s*"([^"]+)"\s*,\s*"category"\s*:\s*"([^"]+)"', raw)
        if not entries:
            raise ValueError(f"No motion preset entries found in {path}")
        scenes = [{"id": name, "startFrame": i * 60, "endFrame": (i + 1) * 60, "title": label, "category": category, "transitionOut": "motion sequence boundary"} for i, (name, label, category) in enumerate(entries)]
        return {"fps": 30, "durationInFrames": len(scenes) * 60, "scenes": scenes}, len(scenes) * 60
    data = json.loads(path.read_text(encoding="utf-8"))
    if metadata_path and metadata_path.exists():
        meta = json.loads(metadata_path.read_text(encoding="utf-8"))
        data = {**meta, **data}
    return data, 0

def extract_event_markers(contract_path: str | Path, *, metadata_path: str | Path | None = None, default_transition_frames: int = 18) -> dict:
    path = Path(contract_path)
    meta_path = Path(metadata_path) if metadata_path else None
    data, inferred_total = _read_contract(path, meta_path)
    fps = int(data.get("fps") or (data.get("format") or {}).get("fps") or 30)
    if fps <= 0:
        raise ValueError("Timeline contract fps must be positive")
    fmt = data.get("format") if isinstance(data.get("format"), dict) else {}
    total_frames = int(data.get("durationInFrames") or data.get("frames") or fmt.get("durationInFrames") or fmt.get("frames") or inferred_total or 0)
    duration_seconds = data.get("durationSeconds") or fmt.get("durationSeconds")
    scenes = data.get("scenes") or data.get("timeline")
    if not total_frames and duration_seconds:
        total_frames = round(float(duration_seconds) * fps)
    if not total_frames and isinstance(scenes, list):
        durations = []
        for scene in scenes:
            if not isinstance(scene, dict): continue
            if isinstance(scene.get("durationFrames"), (int, float)): durations.append(int(scene["durationFrames"]))
            elif isinstance(scene.get("durationSeconds"), (int, float)): durations.append(round(float(scene["durationSeconds"]) * fps))
            elif isinstance(scene.get("duration"), (int, float)): durations.append(round(float(scene["duration"]) * fps))
        declared_gaps = data.get("gapFramesBetween")
        gap_total = sum(int(g) for g in declared_gaps) if isinstance(declared_gaps, list) else max(0, len(durations)-1) * int(data.get("gapFrames", 0))
        total_frames = sum(durations) + gap_total
    if not total_frames:
        raise ValueError(f"Timeline contract has no total duration: {path}")
    if not isinstance(scenes, list) or not scenes:
        raise ValueError(f"Timeline contract has no scenes: {path}")

    # Determine whether legacy start/duration values are seconds or frames from the
    # contract's declared total; explicit startFrame/endFrame always win.
    numeric_ends = []
    for s in scenes:
        if not isinstance(s, dict):
            continue
        if isinstance(s.get("endFrame"), (int, float)):
            numeric_ends.append(float(s["endFrame"]))
        elif isinstance(s.get("end"), (int, float)):
            numeric_ends.append(float(s["end"]))
        elif isinstance(s.get("start"), (int, float)) and isinstance(s.get("duration"), (int, float)):
            numeric_ends.append(float(s["start"]) + float(s["duration"]))
    raw_max = max(numeric_ends or [0])
    raw_is_frames = raw_max > total_frames / fps * 1.5
    if not raw_is_frames and abs(raw_max - total_frames) <= max(2, fps * 0.1):
        raw_is_frames = True

    normalized = []
    cursor = 0
    gaps = data.get("gapFramesBetween", [])
    for i, scene in enumerate(scenes):
        if not isinstance(scene, dict):
            continue
        sid = str(scene.get("id") or scene.get("name") or f"scene-{i+1}")
        if isinstance(scene.get("startFrame"), (int, float)):
            start = int(scene["startFrame"])
        elif isinstance(scene.get("start"), (int, float)):
            start = round(float(scene["start"]) * fps) if not raw_is_frames else int(scene["start"])
        else:
            start = cursor + (int(gaps[i-1]) if i > 0 and i-1 < len(gaps) else int(data.get("gapFrames", 0) if i > 0 else 0))
        if isinstance(scene.get("endFrame"), (int, float)):
            end = int(scene["endFrame"])
        elif isinstance(scene.get("end"), (int, float)):
            end = round(float(scene["end"]) * fps) if not raw_is_frames else int(scene["end"])
        elif isinstance(scene.get("durationFrames"), (int, float)):
            end = start + int(scene["durationFrames"])
        elif isinstance(scene.get("duration"), (int, float)):
            end = start + (round(float(scene["duration"]) * fps) if not raw_is_frames else int(scene["duration"]))
        elif isinstance(scene.get("durationSeconds"), (int, float)):
            end = start + round(float(scene["durationSeconds"]) * fps)
        else:
            raise ValueError(f"Scene {sid} has no end/duration")
        if start < 0 or end <= start or end > total_frames + fps:
            raise ValueError(f"Invalid scene range for {sid}: {start}..{end} of {total_frames}")
        normalized.append({**scene, "id": sid, "startFrame": start, "endFrame": min(end, total_frames)})
        cursor = max(cursor, end)

    markers = []
    def add(frame: int, kind: str, scene_id: str, detail: str = ""):
        frame = max(0, min(total_frames - 1, int(frame)))
        markers.append({"frame": frame, "timeSeconds": round(frame / fps, 3), "kind": kind, "sceneId": scene_id, "detail": detail})

    add(0, "video_start", "video", "first rendered frame")
    add(total_frames - 1, "video_end", "video", "last rendered frame")
    for i, scene in enumerate(normalized):
        start, end = scene["startFrame"], scene["endFrame"]
        add(start, "scene_start", scene["id"], str(scene.get("title") or ""))
        add(start + (end - start - 1) // 2, "scene_midpoint", scene["id"], str(scene.get("title") or ""))
        assets = scene.get("assets") if isinstance(scene.get("assets"), list) else []
        brand_hint = any(BRAND_RE.search(str(a)) for a in assets)
        brand_hint = brand_hint or bool(BRAND_RE.search(scene["id"] + " " + str(scene.get("title", ""))))
        motion = scene.get("brandMotion") or scene.get("brand_motion") or {}
        if not isinstance(motion, dict):
            motion = {"type": str(motion)}
        brand_type = str(motion.get("type") or ("drawon" if scene.get("brandDrawOn") else "connection" if scene.get("brandConnection") else "reveal"))
        if brand_hint or motion or scene.get("brandReveal") or scene.get("brandDrawOn") or scene.get("brandConnection"):
            explicit = scene.get("brandReveal") or scene.get("brandDrawOn") or scene.get("brandConnection")
            explicit = explicit if isinstance(explicit, dict) else {}
            duration_value = motion.get("durationFrames")
            if duration_value is None: duration_value = explicit.get("durationFrames")
            if duration_value is None: duration_value = scene.get("brandRevealDurationFrames")
            if duration_value is None: duration_value = 36 if "draw" in brand_type.lower() else 48 if "connection" in brand_type.lower() else 24
            delay_value = motion.get("delayFrames")
            if delay_value is None: delay_value = explicit.get("delayFrames")
            delay = int(delay_value or 0)
            duration = int(duration_value)
            add(start + delay + duration, "brand_reveal_complete", scene["id"], brand_type)
        if i < len(normalized) - 1:
            nxt = normalized[i + 1]
            transition = scene.get("transition")
            transition_text = str(scene.get("transitionOut") or scene.get("transition_out") or transition or "")
            transition_duration = default_transition_frames
            if isinstance(transition, dict) and isinstance(transition.get("durationFrames"), (int, float)):
                transition_duration = int(transition["durationFrames"])
            else:
                matches = re.findall(r"(\d+)\s*[- ]?\s*frames?", transition_text, re.I)
                if matches:
                    transition_duration = int(matches[0])
            if nxt["startFrame"] < end:
                transition_start = nxt["startFrame"]
            else:
                transition_start = max(start, end - transition_duration)
            transition_end = min(total_frames - 1, transition_start + transition_duration)
            add(transition_start - 1, "pre_transition", scene["id"], f"to:{nxt['id']}")
            add(transition_end, "post_transition", nxt["id"], f"from:{scene['id']} duration:{transition_duration}f")

    markers.sort(key=lambda m: (m["frame"], m["kind"], m["sceneId"]))
    unique = []
    seen = set()
    for marker in markers:
        key = (marker["frame"], marker["kind"], marker["sceneId"])
        if key not in seen:
            seen.add(key)
            unique.append(marker)
    return {"fps": fps, "totalFrames": total_frames, "source": str(path), "sceneCount": len(normalized), "markers": unique}

def write_event_contact_sheets(video: str | Path, contract_path: str | Path, outdir: str | Path, *, metadata_path: str | Path | None = None, default_transition_frames: int = 18) -> dict:
    from PIL import Image, ImageDraw
    out = Path(outdir); out.mkdir(parents=True, exist_ok=True)
    timeline = extract_event_markers(contract_path, metadata_path=metadata_path, default_transition_frames=default_transition_frames)
    markers = timeline["markers"]
    frames_dir = out / "event-frames"; frames_dir.mkdir(parents=True, exist_ok=True)
    for old in frames_dir.glob("event-*.png"): old.unlink()
    unique_frames = sorted({m["frame"] for m in markers})
    select = "+".join(f"eq(n\\,{frame})" for frame in unique_frames)
    filt = f"select='{select}',scale=320:420:force_original_aspect_ratio=decrease"
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(video), "-vf", filt, "-vsync", "0", "-frames:v", str(len(unique_frames)), str(frames_dir / "event-%04d.png")]
    p = subprocess.run(cmd, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if p.returncode:
        raise RuntimeError(f"Event frame extraction failed: {p.stdout[-2000:]}")
    images = sorted(frames_dir.glob("event-*.png"))
    if len(images) != len(unique_frames):
        raise RuntimeError(f"Extracted {len(images)} unique event frames but expected {len(unique_frames)}")
    marker_labels = {}
    for marker in markers:
        marker_labels.setdefault(marker["frame"], []).append(f"{marker['kind']}:{marker['sceneId']}")
    for old_sheet in out.glob("contact-sheet-*.png"): old_sheet.unlink()
    for page_index in range((len(images) + 11) // 12):
        subset = list(zip(images[page_index*12:(page_index+1)*12], unique_frames[page_index*12:(page_index+1)*12]))
        sheet = Image.new("RGB", (4*360, 3*470), (20, 25, 34))
        draw = ImageDraw.Draw(sheet)
        for tile_index, (img_path, frame_number) in enumerate(subset):
            im = Image.open(img_path).convert("RGB")
            im.thumbnail((340, 420))
            x = (tile_index % 4) * 360 + (340-im.width)//2 + 10
            y = (tile_index // 4) * 470 + 34
            sheet.paste(im, (x, y))
            label = f"f{frame_number:05d}  " + " | ".join(marker_labels[frame_number])
            draw.text(((tile_index % 4)*360 + 8, (tile_index // 4)*470 + 8), label[:54], fill=(255,255,255))
        sheet.save(out / f"contact-sheet-{page_index+1:02d}.png")
    manifest = {**timeline, "contactSheets": (len(images)+11)//12, "extractedFrames": len(images), "uniqueEventFrames": unique_frames}
    (out / "event-markers.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifest

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--video", required=True); p.add_argument("--timeline", required=True); p.add_argument("--metadata")
    p.add_argument("--out", default="out/qa"); p.add_argument("--transition-frames", type=int, default=18)
    a = p.parse_args()
    print(json.dumps(write_event_contact_sheets(a.video, a.timeline, a.out, metadata_path=a.metadata, default_transition_frames=a.transition_frames), ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
