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
## Director truth
- The built-in Director is deterministic and offline: it validates creative briefs, computes timing and generates executable scene modules.
- It is not an LLM and must not claim arbitrary natural-language understanding or model-generated scripts.
- Any future AI provider must be optional, user-configured, and secret-safe; no API key in source or project JSON.
## Project contract
- 1920x1080, 30 FPS, H.264, yuv420p.
- Validate all IDs, timing, transitions, colors and asset paths before rendering.
- Scene time is integer frames; timelines are contiguous and have no implicit gaps.
- Scene modules must contain executable React components and use shared production primitives.
- Audio is optional. Use Remotion Audio volume callbacks for fades and automation; never assume missing assets exist.
## Quality gates
- Run npm run typecheck and npm test.
- Run Blender Python syntax check and a background smoke render.
- Full-video QC must use ffprobe to verify file existence, size, duration, H.264, dimensions, frame rate and pixel format.
- Inspect Actions job steps and artifacts before reporting a render successful.
- Report PASS / FAIL / NOT RUN with evidence; never claim success without it.
## Resources and licensing
- Limit Chromium concurrency and Blender threads; prefer sequential renders and smoke tests.
- Pin direct npm versions. Generate a lockfile before production release.
- Remotion uses its own license; Three.js is MIT; Blender is GPL. Review transitive licenses and FFmpeg build obligations.
- Do not use stock footage or unlicensed music. Use original procedural visuals or assets with documented licenses.


## Visual direction and delivery lessons (mandatory)
- Every scene must explain its idea through visible action and imagery, not a static illustration with text laid over it.
- Give every scene a distinct composition, camera distance, and visual rhythm; carry one meaningful visual element across scene transitions to connect the story.
- Never place captions or titles over a face, the product, or the scene's primary action.
- Every claim made by on-screen text must be visibly demonstrated by the artwork and motion in that scene.
- Before delivery, extract a frame at every whole second, inspect the complete contact sheet, and fix visual defects before publishing the artifact.
- Treat the contact sheet / storyboard as a required delivery artifact alongside the rendered video.

## Production delivery constraints (mandatory)
- For vertical 1080x1920 platform videos, keep all titles/captions inside the safe rectangle x=80..860 and y=160..1500. Keep the bottom 420px and rightmost 220px free of essential text or controls; never cover a face, product, sensor, or primary action.
- Motion QA must validate the direction and meaning of an action, not merely detect pixel movement. Examples: a cup being filled must show its liquid surface rising and its liquid area increasing; it must not visually drain while the narration says it fills.
- Audio delivery target is approximately -16 LUFS integrated. Measure the rendered final MP4, not only the source WAV; fail QA outside -18 to -14 LUFS and normalize the final mix toward -16 LUFS.
- Every production deliverable includes an MP4, a separate cover image, a publish-ready title and description, and a contact sheet made from one inspected frame per second. Upload the video and contact sheet together as one artifact.
- Do not add reusable motion systems, dependencies, or engine abstractions unless a specific approved video requires them. Prefer the smallest video-scoped change.
- Episode briefs are editorial approval gates: do not implement or render an episode until the user explicitly approves its brief.
