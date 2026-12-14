# Production Kit

Reusable, frame-driven Remotion primitives for Arabic-first motion graphics. Components are visual building blocks, not a substitute for a scene's story.

## Core primitives
- `KitStage`, `KTitle`, `KCaptions`, `KProgress`: scene atmosphere, typography, timed captions and progress.
- `KPhone`, `KGlass`, `KConnector`, `KFocus`, `KScan`, `KZoom`: interface and explanatory overlays.
- `KBeforeAfter`, `KWarning`, `KEnding`, `KTransition`: editorial devices for comparison, alerts and transitions.

## Scene-level visual grammar
Import `SceneVisuals.tsx` for reusable scene visuals:
- `DataFlowVisual`: moving packet follows a visible source-to-destination path.
- `ProcessVisual`: sequentially activated stages with directional progression.
- `ComparisonVisual`: matched before/after panels with animated values.
- `MetricsVisual`: normalized, baseline-driven data bars with animated values.
- `DeviceVisual`: dimensional device silhouette with a live screen and staggered interface rows.

Use `visual-language.ts` to select a treatment based on the information being explained. Its keyword router is a deterministic helper, not an LLM. Each brief must still specify what viewers should understand, what visibly changes and why the camera moves.

## Production rules
- Every scene demonstrates its claim through visible action; never rely on text over a static background.
- Change composition and camera distance when the information type changes.
- Carry one meaningful object or signal across transitions.
- Keep captions away from the product, faces and primary action; preserve platform-safe areas.
- Use official product marks only when the actual brand asset and its license/source are documented. Procedural mockups are not genuine product interfaces or logos.
- Drive animation from `useCurrentFrame()`; avoid wall-clock timers, random motion and external API calls.
- Render and inspect a contact sheet before delivery; validate narration, SFX and final-mix loudness in the MP4.
