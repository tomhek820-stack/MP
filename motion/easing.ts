import type {MotionEasing} from "./types";

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

export function easeProgress(value: number, easing: MotionEasing = "ease-out"): number {
  const t = clamp01(value);
  if (easing === "linear") return t;
  if (easing === "ease-in-out") return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  return 1 - Math.pow(1 - t, 3);
}

/** A bounded, deterministic settle curve with a small overshoot. */
export function settleProgress(value: number): number {
  const t = clamp01(value);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
