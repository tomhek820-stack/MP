import React from "react";
import {interpolate, spring} from "remotion";

export type BrandBackground = "light" | "dark" | "transparent";
export interface BrandRevealProps {
  frame: number;
  fps?: number;
  delay?: number;
  durationFrames?: number;
  background?: BrandBackground;
  depth?: "none" | "soft" | "strong";
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export const BrandReveal: React.FC<BrandRevealProps> = ({
  frame, fps = 30, delay = 0, durationFrames = 24, background = "transparent",
  depth = "soft", children, style, className
}) => {
  const localFrame = Math.max(0, frame - delay);
  const progress = spring({frame: localFrame, fps, config: {damping: 19, stiffness: 145, mass: 0.72}});
  const opacity = interpolate(localFrame, [0, durationFrames], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const shadow = depth === "none" ? "none" : depth === "strong"
    ? "0 18px 38px rgba(0,0,0,.32), 0 2px 8px rgba(0,0,0,.2)"
    : "0 8px 22px rgba(0,0,0,.2)";
  const backdrop = background === "light" ? "rgba(255,255,255,.96)" : background === "dark" ? "rgba(8,14,24,.94)" : "transparent";
  return <div
    data-brand-motion="reveal"
    className={className}
    style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: "fit-content", maxWidth: "100%", height: "auto",
      padding: background === "transparent" ? 0 : 18, borderRadius: 18,
      background: backdrop, boxShadow: shadow, opacity,
      transform: `translateY(${(1 - progress) * 18}px) scale(${0.94 + progress * 0.06})`,
      transformOrigin: "center center", ...style
    }}
  >
    <span style={{display: "block", maxWidth: "100%", height: "auto", lineHeight: 0}}>{children}</span>
  </div>;
};
