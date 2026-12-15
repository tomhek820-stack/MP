import React from "react";
import {interpolate} from "remotion";

export type BrandExitDirection = "left" | "right" | "up" | "down" | "camera";
export interface BrandExitProps {
  frame: number;
  fps?: number;
  delay?: number;
  durationFrames?: number;
  direction?: BrandExitDirection;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const BrandExit: React.FC<BrandExitProps> = ({
  frame, delay = 0, durationFrames = 24, direction = "camera", children, style
}) => {
  const localFrame = Math.max(0, frame - delay);
  const progress = interpolate(localFrame, [0, durationFrames], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const travel: Record<BrandExitDirection, string> = {
    left: `translateX(${-72 * progress}px)`,
    right: `translateX(${72 * progress}px)`,
    up: `translateY(${-64 * progress}px)`,
    down: `translateY(${64 * progress}px)`,
    camera: `translateZ(${-80 * progress}px) scale(${1 + progress * 0.28})`
  };
  return <div data-brand-motion="exit" style={{
    display: "inline-flex", width: "fit-content", maxWidth: "100%", height: "auto",
    opacity: 1 - progress, transform: travel[direction], transformOrigin: "center",
    filter: `blur(${progress * 1.2}px)`, ...style
  }}>{children}</div>;
};
