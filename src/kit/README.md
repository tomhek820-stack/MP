# Production Kit

Reusable, 2D Remotion-ready primitives for Arabic-first motion graphics. This layer is deliberately separate from the existing episode compositions.

## Components

- `KitStage`: deep layered background, subtle grid, parallax particles and vignette.
- `KTitle`: large Arabic title with a sequentially drawn underline on the highlighted word.
- `KCaptions`: sequential word emphasis for a bottom-safe caption line.
- `KProgress`: progressive multi-step strip.
- `KPhone`: detailed phone shell and staggered app-interface rows.
- `KGlass`: frosted glass information card with icon, border and restrained glow.
- `KConnector`: animated SVG connector path.
- `KFocus`, `KScan`, `KZoom`: focus corners, moving scan beam and detail magnifier.
- `KBeforeAfter`, `KWarning`, `KEnding`: comparison, warning and closing treatments.
- `KTransition`: frame-driven fade or wipe overlay.

## Usage

Import from `src/kit/ProductionKit.tsx` inside a Remotion composition. Components use `useCurrentFrame()`, no external API, no network assets, and no added dependencies. Keep all essential Arabic text within the platform-safe area and use scene-specific compositions rather than placing every primitive in every shot.

## Quality constraints

- Components are visual building blocks, not a substitute for a scene's story.
- Every entrance should be staggered and motivated by the preceding action.
- Avoid simultaneous reveal of all elements.
- Do not use the reference clips' topics, creator identity, marks, or exact compositions.
- Render QC must inspect a contact sheet at 0.5-second intervals for a 15-second proof (30 frames), then fix issues before delivery.
- Proof uses original procedural sound effects only; no voiceover or third-party audio.
