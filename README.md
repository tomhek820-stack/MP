# MP — AI Motion Production

A command-line video production system. This repository is **not a website or dashboard**.

## Engines
- **2D:** Remotion compositions and frame-accurate timelines.
- **3D / realtime:** Three.js through `@remotion/three` and React Three Fiber.
- **3D / offline:** Blender Python scene construction and frame rendering.
- **Delivery:** FFmpeg H.264 MP4, 1920×1080, 30 FPS, yuv420p.

## Repository layout
- `src/director/` validates structured briefs and compiles timing/storyboard data.
- `src/effects/` reusable visual effects and transitions.
- `src/three/` reusable Three.js scene graph utilities.
- `blender/` offline 3D renderer.
- `projects/<slug>/` isolated video projects; each owns its brief, assets, and output plan.
- `out/` generated renders (ignored by git).
- `.github/workflows/render.yml` cloud rendering workflow.

## Quick start
Requires Node.js 20+, FFmpeg, and (for offline 3D) Blender 4.x.

```bash
npm install
npm run typecheck
npm test
npm run director -- projects/demo/project.json projects/demo/generated
npm run render:2d
npm run render:threejs
blender -b -t 2 --python blender/render.py -- --project projects/demo/project.json --output out/blender
ffmpeg -y -framerate 30 -i out/blender/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 out/blender.mp4
```

The GitHub Actions Blender job uses `--smoke-frames 30` to verify a one-second 1080p/30 FPS render without wasting runner time. Omit this option for the full project duration.

The current Director compiler accepts a validated JSON production brief. It produces a normalized project file and frame-accurate storyboard. It is a deterministic local planning engine, **not an LLM**; no AI API is called and no API key is required. A natural-language model adapter can be added later behind the same validated schema.

## Project contract
Each project lives in `projects/<slug>/` and includes a `project.json` with:
- `title`, `width: 1920`, `height: 1080`, `fps: 30`
- ordered `scenes[]`: unique id, durationSeconds, title, preset, optional subtitle and accent
- optional `voiceover` and `soundtrack` paths; copy audio files into `public/` before rendering

The demo is a smoke-test composition, not a finished creative production.

## Resource profile
- Render concurrency is capped at 2.
- Blender is run with 2 threads and 16 Eevee samples in CI.
- Prefer sequential full-HD renders; use reduced preview resolution during development.
- Keep generated frames and MP4s out of git; upload them as workflow artifacts.

## Licensing
- Remotion is source-available under its own Remotion License, not an OSI open-source license. Check current eligibility and terms before commercial automation: https://www.remotion.dev/docs/license
- Three.js is MIT: https://threejs.org/license/
- Blender is GNU GPL: https://www.blender.org/about/license/
- Review transitive npm package licenses before redistribution. H.264 codec patent obligations may apply independently of the renderer license.
