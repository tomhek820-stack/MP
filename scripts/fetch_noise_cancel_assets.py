from pathlib import Path
from urllib.request import Request, urlopen
from io import BytesIO
import xml.etree.ElementTree as ET
from PIL import Image

ASSETS = [
    {
        "path": "public/assets/noise-cancel/over-ear-headphones.png",
        "url": "https://mint.gg/free-3d-models/png/over-ear-headphones.png?v=2026-12-02",
        "kind": "png",
        "minimum_bytes": 100_000,
    },
    {
        "path": "public/assets/noise-cancel/speaker-parts.svg",
        "url": "https://upload.wikimedia.org/wikipedia/commons/5/52/Speaker_parts.svg",
        "kind": "svg",
        "sha1": "948519ee03c6cb52abdce715c6f47f8a76f7e27b",
    },
]

for asset in ASSETS:
    target = Path(asset["path"])
    target.parent.mkdir(parents=True, exist_ok=True)
    request = Request(asset["url"], headers={"User-Agent": "MP-Video-Renderer/1.0"})
    with urlopen(request, timeout=30) as response:
        data = response.read()
    if asset["kind"] == "png":
        if len(data) < asset["minimum_bytes"]:
            raise SystemExit(f"Unexpectedly small image: {target} ({len(data)} bytes)")
        image = Image.open(BytesIO(data))
        image.verify()
        image = Image.open(BytesIO(data))
        if image.format != "PNG" or image.size != (1200, 1200) or image.mode != "RGBA":
            raise SystemExit(f"Unexpected 3D render properties for {target}: {image.format}, {image.size}, {image.mode}")
        bounds = image.getchannel("A").getbbox()
        if not bounds:
            raise SystemExit(f"3D render has no visible pixels: {target}")
        subject = image.crop(bounds)
        side = max(subject.size)
        padding = max(12, round(side * 0.055))
        canvas = Image.new("RGBA", (side + padding * 2, side + padding * 2), (0, 0, 0, 0))
        canvas.alpha_composite(subject, ((canvas.width - subject.width) // 2, (canvas.height - subject.height) // 2))
        canvas = canvas.resize((1200, 1200), Image.Resampling.LANCZOS)
        output = BytesIO()
        canvas.save(output, format="PNG", optimize=True)
        data = output.getvalue()
    else:
        from hashlib import sha1
        digest = sha1(data).hexdigest()
        if digest != asset["sha1"]:
            raise SystemExit(f"Checksum mismatch for {target}: {digest}")
        root = ET.fromstring(data)
        if not root.tag.endswith("svg"):
            raise SystemExit(f"Invalid SVG asset: {target}")
    target.write_bytes(data)
    print(f"Fetched and verified {target} ({len(data)} bytes)")
