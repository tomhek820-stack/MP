import type {MotionCategory,MotionName} from "./types";
export interface MotionPreset {name:MotionName;label:string;category:MotionCategory;description:string}
export const MOTION_PRESETS:readonly MotionPreset[] = [
  {
    "name": "fade-up",
    "label": "Fade Up",
    "category": "entrance",
    "description": "Opacity + vertical lift"
  },
  {
    "name": "fade-down",
    "label": "Fade Down",
    "category": "entrance",
    "description": "Opacity + downward lift"
  },
  {
    "name": "slide-left",
    "label": "Slide Left",
    "category": "entrance",
    "description": "Horizontal entry from right"
  },
  {
    "name": "slide-right",
    "label": "Slide Right",
    "category": "entrance",
    "description": "Horizontal entry from left"
  },
  {
    "name": "scale-pop",
    "label": "Scale Pop",
    "category": "entrance",
    "description": "Elastic scale settle"
  },
  {
    "name": "blur-in",
    "label": "Blur In",
    "category": "entrance",
    "description": "Defocus to sharp focus"
  },
  {
    "name": "rotate-in",
    "label": "Rotate In",
    "category": "entrance",
    "description": "Rotational alignment"
  },
  {
    "name": "spring-drop",
    "label": "Spring Drop",
    "category": "entrance",
    "description": "Vertical drop with damped spring"
  },
  {
    "name": "elastic-scale",
    "label": "Elastic Scale",
    "category": "entrance",
    "description": "Multi-oscillation scale settle"
  },
  {
    "name": "flip-x",
    "label": "Flip X",
    "category": "entrance",
    "description": "3D horizontal card flip"
  },
  {
    "name": "flip-y",
    "label": "Flip Y",
    "category": "entrance",
    "description": "3D vertical card flip"
  },
  {
    "name": "spiral-in",
    "label": "Spiral In",
    "category": "entrance",
    "description": "Curved orbit with rotation"
  },
  {
    "name": "skew-in",
    "label": "Skew In",
    "category": "entrance",
    "description": "Perspective skew recovery"
  },
  {
    "name": "clip-up",
    "label": "Clip Up",
    "category": "entrance",
    "description": "Bottom-up geometric reveal"
  },
  {
    "name": "clip-circle",
    "label": "Circle Reveal",
    "category": "entrance",
    "description": "Circular aperture expands"
  },
  {
    "name": "fade-away",
    "label": "Fade Away",
    "category": "exit",
    "description": "Opacity dissolves with slight scale"
  },
  {
    "name": "sink-down",
    "label": "Sink Down",
    "category": "exit",
    "description": "Drops below baseline"
  },
  {
    "name": "lift-away",
    "label": "Lift Away",
    "category": "exit",
    "description": "Rises and thins out"
  },
  {
    "name": "drift-left-out",
    "label": "Drift Left Out",
    "category": "exit",
    "description": "Leaves on a curved left path"
  },
  {
    "name": "shrink-away",
    "label": "Shrink Away",
    "category": "exit",
    "description": "Contracts toward its anchor"
  },
  {
    "name": "flip-out-x",
    "label": "Flip Out X",
    "category": "exit",
    "description": "Rotates away around horizontal axis"
  },
  {
    "name": "flip-out-y",
    "label": "Flip Out Y",
    "category": "exit",
    "description": "Rotates away around vertical axis"
  },
  {
    "name": "blur-away",
    "label": "Blur Away",
    "category": "exit",
    "description": "Defocuses while receding"
  },
  {
    "name": "curtain-close",
    "label": "Curtain Close",
    "category": "exit",
    "description": "Closes from both edges"
  },
  {
    "name": "dissolve",
    "label": "Dissolve",
    "category": "exit",
    "description": "Breaks into a masked fade"
  },
  {
    "name": "wipe-left",
    "label": "Wipe Left",
    "category": "transition",
    "description": "Linear horizontal matte"
  },
  {
    "name": "wipe-right",
    "label": "Wipe Right",
    "category": "transition",
    "description": "Reverse horizontal matte"
  },
  {
    "name": "split-reveal",
    "label": "Split Reveal",
    "category": "transition",
    "description": "Center opens outward"
  },
  {
    "name": "cross-dissolve",
    "label": "Cross Dissolve",
    "category": "transition",
    "description": "Soft opacity handoff"
  },
  {
    "name": "push-left",
    "label": "Push Left",
    "category": "transition",
    "description": "Outgoing and incoming planes push left"
  },
  {
    "name": "push-up",
    "label": "Push Up",
    "category": "transition",
    "description": "Vertical scene replacement"
  },
  {
    "name": "zoom-through",
    "label": "Zoom Through",
    "category": "transition",
    "description": "Fast focal push through"
  },
  {
    "name": "iris-open",
    "label": "Iris Open",
    "category": "transition",
    "description": "Circular aperture opens"
  },
  {
    "name": "diagonal-wipe",
    "label": "Diagonal Wipe",
    "category": "transition",
    "description": "Angled matte sweep"
  },
  {
    "name": "vertical-wipe",
    "label": "Vertical Wipe",
    "category": "transition",
    "description": "Top-to-bottom matte"
  },
  {
    "name": "radial-reveal",
    "label": "Radial Reveal",
    "category": "transition",
    "description": "Radial expansion from focal point"
  },
  {
    "name": "glitch-slice",
    "label": "Glitch Slice",
    "category": "transition",
    "description": "Offset horizontal bands"
  },
  {
    "name": "cube-turn",
    "label": "Cube Turn",
    "category": "transition",
    "description": "Perspective cube rotation"
  },
  {
    "name": "page-peel",
    "label": "Page Peel",
    "category": "transition",
    "description": "Corner peel with depth"
  },
  {
    "name": "luma-reveal",
    "label": "Luma Reveal",
    "category": "transition",
    "description": "Luminance threshold reveal"
  },
  {
    "name": "pulse",
    "label": "Pulse",
    "category": "emphasis",
    "description": "Single controlled scale pulse"
  },
  {
    "name": "heartbeat",
    "label": "Heartbeat",
    "category": "emphasis",
    "description": "Double-beat scale rhythm"
  },
  {
    "name": "shake",
    "label": "Shake",
    "category": "emphasis",
    "description": "Short damped positional shake"
  },
  {
    "name": "wobble",
    "label": "Wobble",
    "category": "emphasis",
    "description": "Alternating rotational wobble"
  },
  {
    "name": "swing",
    "label": "Swing",
    "category": "emphasis",
    "description": "Pendulum emphasis"
  },
  {
    "name": "flash",
    "label": "Flash",
    "category": "emphasis",
    "description": "Brief brightness and opacity flash"
  },
  {
    "name": "tada",
    "label": "Tada",
    "category": "emphasis",
    "description": "Rotate-scale celebratory accent"
  },
  {
    "name": "rubber-band",
    "label": "Rubber Band",
    "category": "emphasis",
    "description": "Anisotropic elastic stretch"
  },
  {
    "name": "jello",
    "label": "Jello",
    "category": "emphasis",
    "description": "Alternating skew deformation"
  },
  {
    "name": "bounce-attention",
    "label": "Bounce Attention",
    "category": "emphasis",
    "description": "Two-stage vertical bounce"
  },
  {
    "name": "push-in",
    "label": "Push In",
    "category": "camera",
    "description": "Camera focal length moves closer"
  },
  {
    "name": "pull-out",
    "label": "Pull Out",
    "category": "camera",
    "description": "Camera retreats to reveal context"
  },
  {
    "name": "pan-left",
    "label": "Pan Left",
    "category": "camera",
    "description": "Camera translates across scene"
  },
  {
    "name": "pan-right",
    "label": "Pan Right",
    "category": "camera",
    "description": "Camera translates opposite"
  },
  {
    "name": "pan-up",
    "label": "Pan Up",
    "category": "camera",
    "description": "Camera cranes upward"
  },
  {
    "name": "pan-down",
    "label": "Pan Down",
    "category": "camera",
    "description": "Camera cranes downward"
  },
  {
    "name": "dutch-tilt",
    "label": "Dutch Tilt",
    "category": "camera",
    "description": "Camera rolls on optical axis"
  },
  {
    "name": "orbit",
    "label": "Orbit",
    "category": "camera",
    "description": "Camera arcs around focal point"
  },
  {
    "name": "handheld",
    "label": "Handheld",
    "category": "camera",
    "description": "Subtle deterministic camera drift"
  },
  {
    "name": "parallax-drift",
    "label": "Parallax Drift",
    "category": "camera",
    "description": "Depth layers move at different rates"
  }
] as const;
export const MOTION_GROUPS = {
entrance: ["fade-up","fade-down","slide-left","slide-right","scale-pop","blur-in","rotate-in","spring-drop","elastic-scale","flip-x","flip-y","spiral-in","skew-in","clip-up","clip-circle"] as const,
exit: ["fade-away","sink-down","lift-away","drift-left-out","shrink-away","flip-out-x","flip-out-y","blur-away","curtain-close","dissolve"] as const,
transition: ["wipe-left","wipe-right","split-reveal","cross-dissolve","push-left","push-up","zoom-through","iris-open","diagonal-wipe","vertical-wipe","radial-reveal","glitch-slice","cube-turn","page-peel","luma-reveal"] as const,
emphasis: ["pulse","heartbeat","shake","wobble","swing","flash","tada","rubber-band","jello","bounce-attention"] as const,
camera: ["push-in","pull-out","pan-left","pan-right","pan-up","pan-down","dutch-tilt","orbit","handheld","parallax-drift"] as const
} as const;
