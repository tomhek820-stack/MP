#!/usr/bin/env python3
"""Build the single source of truth for scene, motion and SFX frame timing."""
import json
import math
from pathlib import Path

FPS = 30
root = Path("projects/three-ai-tools")
source = json.loads((root / "scenes.json").read_text(encoding="utf-8"))
cursor = 0
scenes = []
for item in source["scenes"]:
    duration = int(item.get("durationFrames", math.ceil(item["durationSeconds"] * FPS)))
    start = cursor
    end = start + duration
    scenes.append({
        "id": item["id"], "text": item["text"],
        "durationSeconds": item["durationSeconds"],
        "startFrame": start, "endFrame": end,
        "durationFrames": duration
    })
    gap_list = source.get("gapFramesBetween", [])
    cursor = end + (gap_list[len(scenes)-1] if len(scenes)-1 < len(gap_list) else source.get("gapFrames", 0))

# Deliberate sparse cues: no sound on every object and clear quiet space
# around scene changes / key visual reveals.
offsets = [
    ("click", "opening", 42, 0.18),
    ("swipe", "opening", 112, 0.20),
    ("appear", "notebook", 58, 0.17),
    ("typing", "whisper", 86, 0.14),
    ("final-hit", "summary", 74, 0.22),
]
events = []
for kind, scene_id, offset, gain in offsets:
    scene = next(s for s in scenes if s["id"] == scene_id)
    frame = scene["startFrame"] + offset
    if frame >= scene["endFrame"]:
        raise ValueError(f"SFX event outside scene: {kind}")
    events.append({"id": kind, "kind": kind, "frame": frame, "gain": gain})

assert all(a["kind"] != b["kind"] for a, b in zip(events, events[1:]))
manifest = {
    "fps": FPS, "totalFrames": scenes[-1]["endFrame"],
    "totalSeconds": round(scenes[-1]["endFrame"] / FPS, 6),
    "gapFramesBetween": source.get("gapFramesBetween", []),
    "scenes": scenes, "sfxEvents": events
}
(root / "motion-timing.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
Path("src/three-ai-tools-motion-timing.ts").write_text(
    "export const motionTiming = " + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + " as const;\n",
    encoding="utf-8"
)
print(f"MOTION_TIMING_OK scenes={len(scenes)} events={len(events)} frames={manifest['totalFrames']}")
