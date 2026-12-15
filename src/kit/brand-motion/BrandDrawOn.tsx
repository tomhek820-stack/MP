import React, {cloneElement, isValidElement, ReactElement, ReactNode} from "react";
import {interpolate} from "remotion";
import manifest from "../../../public/assets/brands/manifest.json";
import {BrandReveal} from "./BrandReveal";

export type BrandRenderMode = "stroke" | "fill" | "gradient" | "complex" | "unsupported";
type ManifestAsset = {name: string; renderMode: BrandRenderMode; path: string};
const assets = (manifest as {assets: ManifestAsset[]}).assets;
export const getBrandRenderMode = (name: string): BrandRenderMode =>
  assets.find(asset => asset.name.toLowerCase() === name.toLowerCase())?.renderMode ?? "unsupported";

const animateStrokeTree = (node: ReactNode, offset: number): ReactNode => {
  if (!isValidElement(node)) return node;
  const element = node as ReactElement<Record<string, unknown>>;
  const tag = typeof element.type === "string" ? element.type : "";
  const children = element.props.children as ReactNode;
  const nextChildren = children ? React.Children.map(children, child => animateStrokeTree(child, offset)) : children;
  if (tag === "path" || tag === "line" || tag === "polyline" || tag === "polygon" || tag === "circle" || tag === "ellipse" || tag === "rect") {
    return cloneElement(element, {
      pathLength: 1,
      style: {...(element.props.style as React.CSSProperties | undefined), strokeDasharray: 1, strokeDashoffset: offset}
    }, nextChildren);
  }
  return cloneElement(element, undefined, nextChildren);
};

export interface BrandDrawOnProps {
  assetName: string;
  frame: number;
  fps?: number;
  delay?: number;
  durationFrames?: number;
  children: ReactElement;
  style?: React.CSSProperties;
}

export const BrandDrawOn: React.FC<BrandDrawOnProps> = ({
  assetName, frame, fps = 30, delay = 0, durationFrames = 36, children, style
}) => {
  const mode = getBrandRenderMode(assetName);
  const localFrame = Math.max(0, frame - delay);
  const progress = interpolate(localFrame, [0, durationFrames], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (mode === "unsupported") {
    return <BrandReveal frame={frame} fps={fps} delay={delay} durationFrames={durationFrames} style={style}>
      <span data-brand-fallback="reveal">{children}</span>
    </BrandReveal>;
  }
  if (mode === "stroke") {
    return <div data-brand-draw-mode="stroke" style={{display: "inline-block", maxWidth: "100%", height: "auto", ...style}}>
      {animateStrokeTree(children, 1 - progress)}
    </div>;
  }
  const revealStyle: React.CSSProperties = mode === "fill" || mode === "gradient"
    ? {clipPath: `inset(0 ${100 - progress * 100}% 0 0)`}
    : {clipPath: `inset(0 ${100 - progress * 100}% 0 0 round 2px)`, opacity: interpolate(localFrame, [0, Math.min(durationFrames, 10)], [0.35, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})};
  return <div data-brand-draw-mode={mode} style={{display: "inline-block", maxWidth: "100%", height: "auto", overflow: "hidden", ...revealStyle, ...style}}>
    {children}
  </div>;
};
