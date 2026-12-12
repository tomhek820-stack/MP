import type {CSSProperties} from "react";
import {clamp01, easeProgress, settleProgress} from "./easing";
import type {MotionName, MotionOptions} from "./types";

const DEFAULTS: Required<Pick<MotionOptions, "totalFrames" | "durationInFrames" | "exitFrames" | "distance" | "scaleFrom" | "blurPx" | "rotationDeg" | "easing">> = {
  totalFrames: 90,
  durationInFrames: 24,
  exitFrames: 18,
  distance: 72,
  scaleFrom: 0.78,
  blurPx: 14,
  rotationDeg: -12,
  easing: "ease-out",
};

export function getMotionStyle(name: MotionName, frame: number, options: MotionOptions = {}): CSSProperties {
  const config = {...DEFAULTS, ...options};
  const total = Math.max(1, config.totalFrames);
  const entryFrames = Math.max(1, config.durationInFrames);
  const exitFrames = Math.max(0, config.exitFrames);
  const safeFrame = Math.max(0, Math.min(total - 1, frame));
  const entering = easeProgress(safeFrame / entryFrames, config.easing);
  const exiting = exitFrames === 0
    ? 1
    : easeProgress((total - 1 - safeFrame) / Math.max(1, exitFrames - 1), config.easing);
  // The exit phase runs the same curve backwards without a discontinuity at its first frame.
  const progress = safeFrame >= total - exitFrames ? exiting : entering;
  const visible = Math.min(entering, exiting);
  const distance = config.distance;
  const direction = config.direction;
  const transform = (value: string): CSSProperties => ({
    opacity: visible,
    transform: value,
    transformOrigin: "50% 50%",
    willChange: "transform, opacity, filter, clip-path",
  });

  switch (name) {
    case "fade-up":
      return transform(`translate3d(0, ${(1 - progress) * distance}px, 0)`);
    case "fade-down":
      return transform(`translate3d(0, ${-(1 - progress) * distance}px, 0)`);
    case "slide-left":
      return transform(`translate3d(${(1 - progress) * (direction === "left" ? -distance : distance)}px, 0, 0)`);
    case "slide-right":
      return transform(`translate3d(${(1 - progress) * (direction === "right" ? distance : -distance)}px, 0, 0)`);
    case "scale-pop":
      return transform(`scale(${config.scaleFrom + (1 - config.scaleFrom) * settleProgress(progress)})`);
    case "blur-in":
      return {...transform("translate3d(0, 0, 0)"), filter: `blur(${(1 - progress) * config.blurPx}px)`};
    case "rotate-in":
      return transform(`rotate(${(1 - progress) * config.rotationDeg}deg) translate3d(0, ${(1 - progress) * distance * 0.18}px, 0)`);
    case "wipe-left":
      return {opacity: visible, clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)`, willChange: "clip-path, opacity"};
    case "wipe-right":
      return {opacity: visible, clipPath: `inset(0 0 0 ${(1 - progress) * 100}%)`, willChange: "clip-path, opacity"};
    case "split-reveal": {
      const inset = (1 - progress) * 50;
      return {opacity: visible, clipPath: `inset(0 ${inset}% 0 ${inset}%)`, willChange: "clip-path, opacity"};
    }
    default: {
      const exhaustive: never = name;
      return exhaustive;
    }
  }
}

export function motionProgress(frame: number, totalFrames: number, durationInFrames: number): number {
  return clamp01(frame / Math.max(1, Math.min(totalFrames, durationInFrames)));
}
