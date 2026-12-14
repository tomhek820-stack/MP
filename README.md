# MP 2.0 — AI Motion Director & Professional Production Engine
A CLI-first video production system. This is not a website or dashboard.

## Production engines
- **2D / timeline:** Remotion, frame-accurate React compositions, kinetic typography, editorial graphics, animated geometry, transitions and film grain.
- **Realtime 3D:** Three.js via @remotion/three, embedded in the Remotion timeline for mixed 2D/3D films.
- **Offline 3D:** Blender Python builds a physically based product scene with metallic gold, smoked glass, lighting, DOF and particle accents.
- **Delivery:** FFmpeg H.264 MP4, 1920×1080, 30 FPS, yuv420p. Remotion intermediate output is normalized by FFmpeg before final QC.

## Director capability and limits
The built-in offline Director accepts an English or Arabic creative brief encoded in the project JSON contract, validates it, builds a frame-accurate shot timeline, writes storyboard.json / storyboard.md, and generates executable per-shot React modules plus Blender shot manifests. It is deterministic rule-based software, **not an LLM**: it does not independently interpret arbitrary free-form prose or call an AI model. No API key or paid service is needed.

## Scene-level visual language
The production kit includes a deterministic visual-treatment selector and reusable Remotion scene visuals for data flow, sequential processes, before/after comparisons, metrics and dimensional device explainers. These are procedural explanatory graphics, not authentic third-party product interfaces. Choose a treatment from the information being explained; keep camera movement motivated by the action and preserve frame-deterministic animation.

## Delivery formats
Existing landscape projects remain 1920×1080 at 30 FPS. Social-video compositions use 1080×1920 at 30 FPS. Each delivery should include the MP4, cover, publish-ready copy and an inspected contact sheet. Vertical safe areas and final-mix loudness are checked independently of TypeScript success.

## Layout
- src/director: schema, timeline, compiler and CLI.
- src/runtime: shared executable 2D / Three.js scene renderer.
- src/effects: reusable transition and film effects.
- src/qc: ffprobe-based MP4 verification.
- src/kit: Arabic-first production primitives and scene-level visual language.
- blender: offline 3D scene renderer.
- projects/<slug>: isolated creative brief, scenes, Blender, assets, audio and storyboard.
- out/: local render outputs (gitignored).

## Quick start
Requires Node.js 20+, FFmpeg and Blender 4.x for offline 3D.
```bash
npm install
npm run director -- projects/luxury-gold/project.json projects/luxury-gold
npm run typecheck
npm test
npx remotion browser ensure
npm run render:2d
npm run normalize:video
npm run qc:video -- out/luxury-gold.mp4 45
blender -b -t 2 --python blender/render.py -- --project projects/luxury-gold/project.json --output out/blender
ffmpeg -y -framerate 30 -i out/blender/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 out/blender.mp4
```

## Current production
`projects/luxury-gold/` contains a 45-second black-and-gold fragrance launch concept with six independently authored shots, alternating 2D motion graphics and Three.js 3D product animation. Audio tracks are optional and the current brief intentionally contains no unlicensed music or sound effects. The Blender renderer is a separate offline shot/asset path; the final mixed film uses Remotion and Three.js.

## Audio
Set optional `audio.voiceover`, `audio.soundtrack`, and `audio.soundEffects[]` paths relative to Remotion's `public/` directory. The timeline applies fade automation. The QC workflow does not assume audio exists.

## Licensing
Remotion is source-available under its own Remotion License (not OSI open source); review eligibility for commercial use. Three.js is MIT. Blender is GPL. FFmpeg licensing depends on the installed build; H.264 patent obligations may apply. See LICENSES.md.
