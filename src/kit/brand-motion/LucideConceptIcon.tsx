import React, {cloneElement, ReactElement} from "react";
import {BrandDrawOn} from "./BrandDrawOn";

export type LucideConceptName =
  | "Audio Waveform"
  | "Book Open Text"
  | "Cloud Off"
  | "File Text"
  | "Server";

export interface LucideConceptIconProps {
  name: LucideConceptName;
  frame: number;
  size?: number;
  color?: string;
  durationFrames?: number;
  children: ReactElement<React.SVGProps<SVGSVGElement>>;
  style?: React.CSSProperties;
}

/** One consistent wrapper for the project's checked-in Lucide conceptual SVGs. */
export const LucideConceptIcon: React.FC<LucideConceptIconProps> = ({
  name, frame, size = 48, color = "currentColor", durationFrames = 24, children, style
}) => {
  const svg = cloneElement(children, {
    width: size,
    height: size,
    viewBox: children.props.viewBox ?? "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: children.props.strokeWidth ?? 2,
    strokeLinecap: children.props.strokeLinecap ?? "round",
    strokeLinejoin: children.props.strokeLinejoin ?? "round",
    preserveAspectRatio: "xMidYMid meet",
    style: {...(children.props.style as React.CSSProperties | undefined), maxWidth: size, maxHeight: size}
  });
  return <BrandDrawOn assetName={name} frame={frame} durationFrames={durationFrames} style={{width: size, height: size, color, ...style}}>
    {svg}
  </BrandDrawOn>;
};
