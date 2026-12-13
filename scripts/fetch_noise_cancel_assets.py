from hashlib import sha1
from pathlib import Path
from urllib.request import Request, urlopen

ASSETS = [
    {
        "path": "public/assets/noise-cancel/aurvana-anc-headset.jpg",
        "url": "https://upload.wikimedia.org/wikipedia/commons/0/0a/Aurvana_ANC_Headset.jpg",
        "sha1": "b7d3051349caa96b858ecfc88c4f234eb764e418",
    },
    {
        "path": "public/assets/noise-cancel/speaker-parts.svg",
        "url": "https://upload.wikimedia.org/wikipedia/commons/5/52/Speaker_parts.svg",
        "sha1": "948519ee03c6cb52abdce715c6f47f8a76f7e27b",
    },
]

for asset in ASSETS:
    target = Path(asset["path"])
    target.parent.mkdir(parents=True, exist_ok=True)
    request = Request(asset["url"], headers={"User-Agent": "MP-Video-Renderer/1.0"})
    with urlopen(request, timeout=30) as response:
        data = response.read()
    digest = sha1(data).hexdigest()
    if digest != asset["sha1"]:
        raise SystemExit(f"Checksum mismatch for {target}: {digest}")
    target.write_bytes(data)
    print(f"Fetched and verified {target} ({len(data)} bytes, sha1={digest})")
