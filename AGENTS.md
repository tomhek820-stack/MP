# MP AI Motion Production — Agent Rules

## Product boundary
- This repository is a CLI-first video production system, never a website, dashboard, or web app.
- Every deliverable is a rendered video or a reusable production asset.
- Each production is isolated under `projects/<slug>/`; do not place project-specific assets in shared engine folders.

## Production contract
- Default delivery: MP4, 1920x1080, 30 FPS, H.264, yuv420p, AAC when audio exists.
- Keep compositions deterministic: same project input and seed must produce the same frames.
- Use Remotion for 2D timelines, Blender Python for offline 3D rendering, and Three.js for reusable real-time 3D scene construction.
- Audio is optional; never fail a silent project because an audio file is absent.
- Render to `out/` (gitignored). Never commit rendered binaries.

## Engineering
- Validate all user/project data before rendering; reject invalid durations, missing assets, and unsafe paths.
- No secrets in source, JSON, workflow files, or committed environment files. Read credentials only from environment when a future provider is explicitly configured.
- Prefer local deterministic tools; never claim an AI model generated content unless a configured model was actually called.
- Keep memory use bounded. Render sequentially; avoid parallel full-resolution renders on small runners.
- Pin direct dependency versions, document licenses, and generate a lockfile before production releases.
- Do not add network-sourced stock footage. Use original procedural graphics or user-supplied assets.
- Do not overwrite main directly. Work on a feature branch and open a PR when possible.

## Required verification
- Install dependencies with `npm install --no-audit --no-fund` while the repository has no committed lockfile; use `npm ci` once package-lock.json is committed.
- Run `npm run typecheck`, `npm test`, a Remotion still/render smoke test, and a Blender background smoke test when the environment supports them.
- A GitHub Actions workflow is not proof of success until its run and artifacts are inspected.
- Report each check as PASS, FAIL, or NOT RUN with evidence. Never fabricate render results.
