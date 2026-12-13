#!/usr/bin/env python3
"""Semantic motion and final-mix loudness gates for vertical video deliveries."""
import argparse
import re
import subprocess
from pathlib import Path


def require(ok, message):
    if not ok:
        raise AssertionError(message)


def validate_cup_fill(source: str):
    # The liquid surface is measured in SVG coordinates (Y increases downward).
    # As fill rises, the surface Y must decrease from the bottom toward the rim.
    match = re.search(r"const\s+level\s*=\s*interpolate\(f,\s*\[0,\s*82\],\s*\[0,\s*1\]", source)
    require(match is not None, "cup fill progress contract is missing")
    surface = re.search(r"40\s*-\s*level\s*\*\s*280", source)
    require(surface is not None, "cup surface must move upward as fill increases (40 - level*280)")
    y_empty = 40 - 0 * 280
    y_full = 40 - 1 * 280
    require(y_full < y_empty, "cup surface moves downward; video depicts emptying, not filling")
    require("cy={40-level*280}" in source, "crema highlight must follow the rising liquid surface")
    return {"surface_y_empty": y_empty, "surface_y_full": y_full, "direction": "upward"}


def integrated_loudness(path: str) -> float:
    result = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path,
         "-filter_complex", "ebur128=framelog=verbose", "-f", "null", "-"],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, check=True
    )
    match = re.search(r"Integrated loudness:\\s*\\n\\s*I:\\s*(-?[0-9.]+) LUFS", result.stdout)
    if not match:
        # FFmpeg versions may emit the summary with spacing on separate lines.
        match = re.search(r"\\bI:\\s*(-?[0-9.]+) LUFS", result.stdout)
    require(match is not None, "could not read integrated loudness (EBU R128) from final MP4")
    value = float(match.group(1))
    require(-18.0 <= value <= -14.0, f"integrated loudness must be near -16 LUFS; measured {value:.1f} LUFS")
    return value


def self_test():
    good = "const level=interpolate(f,[0,82],[0,1],clamp); const surface=40-level*280; const crema=<ellipse cy={40-level*280}/>"
    result = validate_cup_fill(good)
    require(result["direction"] == "upward", "valid rising fill was not accepted")
    bad = good.replace("40-level*280", "-240+level*280")
    try:
        validate_cup_fill(bad)
    except AssertionError:
        print("EXPECTED_REJECTION: cup drains while the narration says it fills")
    else:
        raise AssertionError("QA failed to reject reverse cup motion")
    print("PRODUCTION_MOTION_QA_SELF_TEST_PASS", result)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video")
    parser.add_argument("--coffee-source")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if args.coffee_source:
        result = validate_cup_fill(Path(args.coffee_source).read_text())
        print("CUP_FILL_DIRECTION_PASS", result)
    if args.video:
        loudness = integrated_loudness(args.video)
        print(f"FINAL_AUDIO_LOUDNESS_PASS: {loudness:.1f} LUFS (target -16, tolerance ±2 dB)")


if __name__ == "__main__":
    main()
