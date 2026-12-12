export const MOTION_NAMES = [
  "fade-up",
  "fade-down",
  "slide-left",
  "slide-right",
  "scale-pop",
  "blur-in",
  "rotate-in",
  "wipe-left",
  "wipe-right",
  "split-reveal",
] as const;

export type MotionName = (typeof MOTION_NAMES)[number];
export type MotionEasing = "linear" | "ease-out" | "ease-in-out";

export interface MotionOptions {
  /** Total local sequence length in frames. */
  totalFrames?: number;
  /** Entry duration in frames. */
  durationInFrames?: number;
  /** Exit duration in frames. Set to 0 to disable exit animation. */
  exitFrames?: number;
  /** Translation distance in pixels. */
  distance?: number;
  /** Starting scale for scale-pop. */
  scaleFrom?: number;
  /** Starting blur radius for blur-in. */
  blurPx?: number;
  /** Starting rotation in degrees for rotate-in. */
  rotationDeg?: number;
  /** Direction override for directional effects. */
  direction?: "left" | "right" | "up" | "down";
  easing?: MotionEasing;
}
