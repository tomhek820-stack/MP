import json
import tempfile
import unittest
from pathlib import Path

from qa.event_contact_sheet import extract_event_markers


class EventMarkerTests(unittest.TestCase):
    def write_json(self, root: Path, name: str, data: dict) -> Path:
        path = root / name
        path.write_text(json.dumps(data), encoding="utf-8")
        return path

    def test_scene_midpoints_transitions_brand_completion_and_end_are_exact(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            contract = self.write_json(root, "scenes.json", {
                "fps": 30, "durationInFrames": 300,
                "scenes": [
                    {
                        "id": "brand-intro", "startFrame": 0, "endFrame": 150,
                        "assets": ["assets/brands/openai.svg"],
                        "brandMotion": {"type": "drawon", "delayFrames": 6, "durationFrames": 36},
                        "transition": {"durationFrames": 18}
                    },
                    {"id": "second", "startFrame": 120, "endFrame": 300}
                ]
            })
            result = extract_event_markers(contract)
            events = {(m["kind"], m["sceneId"]): m["frame"] for m in result["markers"]}
            self.assertEqual(events[("video_start", "video")], 0)
            self.assertEqual(events[("video_end", "video")], 299)
            self.assertEqual(events[("scene_start", "brand-intro")], 0)
            self.assertEqual(events[("scene_midpoint", "brand-intro")], 74)
            self.assertEqual(events[("brand_reveal_complete", "brand-intro")], 42)
            self.assertEqual(events[("pre_transition", "brand-intro")], 119)
            self.assertEqual(events[("post_transition", "second")], 138)

    def test_seconds_contract_is_converted_to_exact_30fps_frames(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            contract = self.write_json(root, "brief.json", {
                "format": {"fps": 30, "durationSeconds": 10},
                "scenes": [
                    {"id": "one", "start": 0, "duration": 4},
                    {"id": "two", "start": 4, "duration": 6, "assets": ["assets/brands/fictional-logo"]}
                ]
            })
            result = extract_event_markers(contract)
            events = {(m["kind"], m["sceneId"]): m["frame"] for m in result["markers"]}
            self.assertEqual(result["totalFrames"], 300)
            self.assertEqual(events[("scene_start", "two")], 120)
            self.assertEqual(events[("scene_midpoint", "two")], 209)
            self.assertEqual(events[("brand_reveal_complete", "two")], 144)

    def test_sequential_duration_frames_and_declared_gaps(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            contract = self.write_json(root, "three-ai.json", {
                "fps": 30, "gapFrames": 5,
                "gapFramesBetween": [5, 5],
                "scenes": [
                    {"id": "a", "durationFrames": 60},
                    {"id": "b", "durationFrames": 90},
                    {"id": "c", "durationFrames": 30}
                ]
            })
            result = extract_event_markers(contract)
            starts = [m["frame"] for m in result["markers"] if m["kind"] == "scene_start"]
            self.assertEqual(result["totalFrames"], 190)
            self.assertEqual(starts, [0, 65, 160])

    def test_motion_preset_contract_uses_real_sequence_entries(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "presets.ts"
            path.write_text('''export const MOTION_PRESETS = [
              { "name": "fade-up", "label": "Fade Up", "category": "entrance", "description": "entry" },
              { "name": "wipe-left", "label": "Wipe Left", "category": "transition", "description": "wipe" }
            ] as const;''', encoding="utf-8")
            result = extract_event_markers(path)
            starts = [m["frame"] for m in result["markers"] if m["kind"] == "scene_start"]
            self.assertEqual(result["totalFrames"], 120)
            self.assertEqual(starts, [0, 60])


    def test_every_renderable_composition_has_exact_scene_event_markers(self):
        repo = Path.cwd()
        config = json.loads((repo / "qa/composition-contracts.json").read_text(encoding="utf-8"))
        self.assertEqual(len(config["compositions"]), 11)
        for video, spec in config["compositions"].items():
            with self.subTest(video=video):
                timeline = extract_event_markers(
                    repo / spec["timeline"],
                    metadata_path=(repo / spec["metadata"]) if spec.get("metadata") else None,
                    default_transition_frames=config.get("defaultTransitionFrames", 18),
                )
                self.assertGreater(timeline["totalFrames"], 0)
                self.assertGreaterEqual(timeline["sceneCount"], 1)
                events = {(m["kind"], m["sceneId"]): m["frame"] for m in timeline["markers"]}
                self.assertEqual(events[("video_start", "video")], 0)
                self.assertEqual(events[("video_end", "video")], timeline["totalFrames"] - 1)
                self.assertTrue(any(kind == "scene_start" for kind, _ in events))
                self.assertTrue(any(kind == "scene_midpoint" for kind, _ in events))
                self.assertTrue(all(0 <= m["frame"] < timeline["totalFrames"] for m in timeline["markers"]))

    def test_markdown_episode_ranges_use_metadata_fps_and_total(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            md = root / "episode.md"
            meta = root / "episode.json"
            md.write_text("## المشاهد\n1. 0–5s — Hook\n2. 5–11s — Layers\n3. 11–30s — End\n", encoding="utf-8")
            meta.write_text(json.dumps({"fps": 30, "durationInFrames": 900}), encoding="utf-8")
            result = extract_event_markers(md, metadata_path=meta)
            starts = [m["frame"] for m in result["markers"] if m["kind"] == "scene_start"]
            self.assertEqual(starts, [0, 150, 330])
            self.assertEqual(result["totalFrames"], 900)


if __name__ == "__main__":
    unittest.main()
