#!/usr/bin/env python3
"""Verify the unified brand manifest, local asset hashes, licenses and SVG safety."""
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "public/assets/brands/manifest.json"
manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
required = {"name", "category", "path", "source", "fileType", "variant", "renderMode", "license", "updatedAt", "sha256"}
categories = {"ai", "open-source", "developer", "conceptual"}
variants = {"light", "dark", "color", "mono"}
render_modes = {"stroke", "fill", "gradient", "complex", "unsupported"}
seen = set()
svg_count = 0
digest_errors = []

if manifest.get("schemaVersion") != 1 or not isinstance(manifest.get("assets"), list):
    raise SystemExit("Invalid brand manifest header")

for asset in manifest["assets"]:
    missing = required - asset.keys()
    if missing:
        raise SystemExit(f"{asset.get('name', '<unnamed>')} missing manifest fields: {sorted(missing)}")
    if asset["category"] not in categories or asset["variant"] not in variants or asset["renderMode"] not in render_modes:
        raise SystemExit(f"Invalid classification for {asset['name']}")
    if asset["path"] in seen:
        raise SystemExit(f"Duplicate manifest path: {asset['path']}")
    seen.add(asset["path"])
    path = (ROOT / asset["path"]).resolve()
    if ROOT not in path.parents:
        raise SystemExit(f"Asset path escapes repository: {asset['path']}")
    if not path.is_file():
        raise SystemExit(f"Missing asset file: {asset['path']}")
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    if digest != asset["sha256"]:
        digest_errors.append(f"SHA-256 mismatch for {asset['name']}: expected {asset['sha256']}, got {digest}")
    if not asset["source"].strip() or not asset["license"].strip():
        raise SystemExit(f"Missing source/license attribution for {asset['name']}")

    if asset["fileType"] == "svg":
        svg_count += 1
        try:
            root = ET.fromstring(data)
        except ET.ParseError as exc:
            raise SystemExit(f"Malformed SVG {asset['path']}: {exc}") from exc
        if root.tag.split("}")[-1] != "svg":
            raise SystemExit(f"Root element is not SVG: {asset['path']}")
        view_box = root.attrib.get("viewBox", "")
        numbers = re.split(r"[ ,]+", view_box.strip())
        if len(numbers) != 4:
            raise SystemExit(f"SVG has no valid viewBox: {asset['path']}")
        try:
            _, _, width, height = map(float, numbers)
        except ValueError as exc:
            raise SystemExit(f"SVG viewBox is not numeric: {asset['path']}") from exc
        if width <= 0 or height <= 0:
            raise SystemExit(f"SVG viewBox has non-positive dimensions: {asset['path']}")
        for element in root.iter():
            tag = element.tag.split("}")[-1].lower()
            if tag in {"script", "foreignobject"}:
                raise SystemExit(f"Unsafe SVG element {tag} in {asset['path']}")
            for key, value in element.attrib.items():
                local_key = key.split("}")[-1].lower()
                if local_key in {"href", "src"} and value and not value.startswith(("#", "data:")):
                    raise SystemExit(f"External SVG reference in {asset['path']}: {value}")
        if not any(element.tag.split("}")[-1] in {"path", "rect", "circle", "ellipse", "polygon", "polyline", "line"} for element in root.iter()):
            raise SystemExit(f"SVG has no drawable geometry: {asset['path']}")
        if asset["renderMode"] == "stroke" and not any("stroke" in element.attrib for element in root.iter()):
            raise SystemExit(f"Stroke renderMode has no stroke geometry: {asset['path']}")
    elif asset["fileType"] == "ttf":
        if not data.startswith(b"\x00\x01\x00\x00"):
            raise SystemExit(f"Invalid TrueType signature: {asset['path']}")
    else:
        raise SystemExit(f"Unsupported fileType {asset['fileType']} in {asset['name']}")

for source in manifest.get("sources", []):
    license_file = source.get("licenseFile")
    if license_file and not (ROOT / license_file).is_file():
        raise SystemExit(f"Missing source license file: {license_file}")

if digest_errors:
    raise SystemExit("\n".join(digest_errors))

print(f"BRAND_ASSETS_OK assets={len(manifest['assets'])} svg={svg_count} fonts={len(manifest['assets'])-svg_count}")
