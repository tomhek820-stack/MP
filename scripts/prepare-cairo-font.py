#!/usr/bin/env python3
"""Materialize the repository's licensed Cairo font into the engine-wide public asset path."""
import base64
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "public/assets/brands/manifest.json"
SOURCE = ROOT / "projects/three-ai-tools/assets/Cairo.ttf.base64"
LICENSE = ROOT / "projects/three-ai-tools/assets/CAIRO-OFL.txt"

manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
entry = next((asset for asset in manifest["assets"] if asset["name"] == "Cairo"), None)
if entry is None:
    raise SystemExit("Cairo font is missing from the unified asset manifest")

license_text = LICENSE.read_text(encoding="utf-8")
if "SIL OPEN FONT LICENSE Version 1.1" not in license_text:
    raise SystemExit("Cairo OFL 1.1 license text is missing or invalid")

encoded = "".join(SOURCE.read_text(encoding="ascii").split())
font_bytes = base64.b64decode(encoded, validate=True)
if not font_bytes.startswith(b"\x00\x01\x00\x00"):
    raise SystemExit("Cairo payload is not a valid TrueType font")
digest = hashlib.sha256(font_bytes).hexdigest()
if digest != entry["sha256"]:
    raise SystemExit(f"Cairo SHA-256 mismatch: expected {entry['sha256']}, got {digest}")

destination = ROOT / entry["path"]
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_bytes(font_bytes)
(ROOT / "public/assets/fonts/CAIRO-OFL.txt").write_text(license_text, encoding="utf-8")
print(f"CAIRO_FONT_READY bytes={len(font_bytes)} sha256={digest}")
