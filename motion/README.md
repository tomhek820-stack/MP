# MP Motion Library — 60 deterministic presets

60 original frame-driven presets in five tested families: 15 entrances, 10 exits, 15 transitions, 10 emphasis behaviors and 10 camera behaviors.

Each preset has a distinct transform, mask, deformation or camera behavior. Presets are low-level motion vocabulary; they do not decide what a scene should depict. Use the scene-level visual grammar in `src/kit/visual-language.ts` and executable visual components in `src/kit/SceneVisuals.tsx` to make motion serve the information.

Tune totalFrames, durationInFrames, exitFrames, distance, scaleFrom, blurPx, rotationDeg, easing, intensity and origin. Motion remains deterministic and frame-driven.
