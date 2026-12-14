# MP AI Motion Production — Engineering Rules

## Product boundary
- CLI-first production software only. Never create a website, dashboard or control panel.
- Every project is isolated in projects/<slug>/ with brief, storyboard, scenes, Blender sources, assets, audio and render outputs.
- Generated binaries go to out/ (gitignored) and Actions artifacts, never git.

## Engines
- Remotion is the frame-accurate timeline and H.264 delivery engine.
- Three.js / @remotion/three supplies timed realtime 3D shots inside Remotion.
- Blender Python is the offline physically based 3D renderer for independently rendered shots and assets.
- Do not label a 3D shot Blender-rendered unless Blender actually rendered its frames.
- Use 2D for typography, labels and diagrams; use 3D when physical depth, volume, spatial relationships or camera movement materially improves understanding. Prefer deliberate 2D/3D hybrids.

## Director truth
- The built-in Director is deterministic and offline: it validates creative briefs, computes timing and generates executable scene modules.
- Keyword-based visual routing is a deterministic aid, not an LLM or natural-language understanding.
- Any future AI provider must be optional, user-configured and secret-safe; no API key in source or project JSON.

## Project contract
- Existing landscape projects remain 1920x1080 at 30 FPS. Vertical social productions use 1080x1920 at 30 FPS.
- Validate all IDs, timing, transitions, colors and asset paths before rendering.
- Scene time is integer frames; timelines are contiguous and have no implicit gaps.
- Scene modules must contain executable React components and use shared production primitives.
- Audio is optional. Use Remotion Audio volume callbacks for fades and automation; never assume missing assets exist.

## Visual direction (mandatory)
- Every scene explains its idea through visible action, not a static illustration with text laid over it.
- Select the visual metaphor from information type: process=sequential stages; data flow=visible path and moving packets; comparison=matched split composition; metrics=baseline-driven charts; device=recognizable dimensional hero; story=cause-and-effect shots.
- Give every scene a distinct composition, camera distance and visual rhythm. Carry one meaningful visual element across transitions.
- Use camera movement to reveal, follow or compare information; do not add movement without narrative purpose.
- Real product marks and interface screenshots must be sourced and license-documented. Never invent logos or imply a procedural mockup is the actual product UI.
- Never place captions or titles over a face, product, sensor or primary action.
- Every on-screen claim must be visibly demonstrated by artwork and motion.

## Audio and delivery quality gates
- Run npm run typecheck and npm test.
- Run Blender Python syntax check and a background smoke render when Blender scenes are part of the project.
- Full-video QC must use ffprobe to verify file existence, size, duration, codec, dimensions, frame rate and pixel format.
- For vertical 1080x1920 platform videos, keep essential titles/captions inside x=80..860 and y=160..1500; keep the bottom 420px and rightmost 220px free of essential text or controls.
- Motion QA validates the direction and meaning of an action, not merely pixel movement.
- Audio target is approximately -16 LUFS integrated. Measure the final MP4, fail QA outside -18 to -14 LUFS and normalize toward -16 LUFS.
- Every production deliverable includes MP4, separate cover, publish-ready title/description, and contact sheet with at least one inspected frame per second.
- Inspect the complete contact sheet and fix defects before publishing.
- Inspect Actions job steps and artifacts before reporting success. Report PASS / FAIL / NOT RUN with evidence; never claim success without it.

## Resources and licensing
- Limit Chromium concurrency and Blender threads; prefer sequential renders and smoke tests.
- Pin direct npm versions and keep the lockfile synchronized before production release.
- Do not use stock footage or unlicensed music. Prefer original procedural visuals or assets with documented licenses.
- Do not add reusable motion systems, dependencies or abstractions without a specific production need.
- Episode briefs are editorial approval gates: do not implement or render an episode until the user explicitly approves its brief.
