import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

export const CinematicWipe: React.FC<{children: React.ReactNode; durationInFrames: number}> = ({children, durationInFrames}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, Math.min(18, durationInFrames / 2), durationInFrames], [0, 1, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill style={{opacity: progress, clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)`}}>{children}</AbsoluteFill>;
};
