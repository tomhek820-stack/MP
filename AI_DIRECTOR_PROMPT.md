# MP Creative Director Contract
The Director input is a project JSON brief. It supports Arabic and English metadata and validates:
- creative premise, language, delivery profile and slug
- shot order, durations, engine assignment, visual preset and action
- camera movement, accent color and transition timing
It compiles integer-frame timeline ranges, storyboard.json, storyboard.md, executable scene React components and Blender shot manifests.
The current implementation is deterministic and offline. It does not call an LLM, generate arbitrary prose from a prompt, or claim model reasoning. A model adapter must be a separate opt-in provider with credentials supplied through environment variables only.
## Direction requirements
Every shot must specify a visible action, camera move, engine, duration, transition and one clear communicative purpose. Prefer motivated camera movement, purposeful lighting, readable type and continuity across cuts. Never create a website or dashboard.
