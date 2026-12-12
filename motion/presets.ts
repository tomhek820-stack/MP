import type {MotionName} from "./types";

export interface MotionPreset {
  name: MotionName;
  label: string;
  category: "entrance" | "transition";
  description: string;
}

export const MOTION_PRESETS: readonly MotionPreset[] = [
  {name: "fade-up", label: "Fade Up", category: "entrance", description: "Opacity and upward lift."},
  {name: "fade-down", label: "Fade Down", category: "entrance", description: "Opacity and downward lift."},
  {name: "slide-left", label: "Slide Left", category: "entrance", description: "Enters from the right edge."},
  {name: "slide-right", label: "Slide Right", category: "entrance", description: "Enters from the left edge."},
  {name: "scale-pop", label: "Scale Pop", category: "entrance", description: "Controlled scale-up with opacity."},
  {name: "blur-in", label: "Blur In", category: "entrance", description: "Sharpens into focus."},
  {name: "rotate-in", label: "Rotate In", category: "entrance", description: "Rotates into its final alignment."},
  {name: "wipe-left", label: "Wipe Left", category: "transition", description: "Reveals through a left-to-right mask."},
  {name: "wipe-right", label: "Wipe Right", category: "transition", description: "Reveals through a right-to-left mask."},
  {name: "split-reveal", label: "Split Reveal", category: "transition", description: "Opens from the center outward."},
] as const;
