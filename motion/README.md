# MP Motion Library

Ten deterministic, frame-based 2D motion presets designed for Remotion. The library is dependency-light and does not change the existing cinematic transition component.

```tsx
import {getMotionStyle} from "../motion";

const style = getMotionStyle("fade-up", useCurrentFrame(), {
  totalFrames: 90,
  durationInFrames: 24,
  exitFrames: 18,
  distance: 96,
  easing: "ease-out",
});
```

Every preset supports a configurable entry and exit window. Tune `totalFrames`, `durationInFrames`, `exitFrames`, `distance`, `scaleFrom`, `blurPx`, `rotationDeg`, `direction`, and `easing` as appropriate. All calculations are deterministic and frame-based.
