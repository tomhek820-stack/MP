import React from "react";
import {interpolate} from "remotion";

export interface BrandConnectionNode {
  id: string;
  name: string;
  role: string;
  logo: React.ReactNode;
  activeFromFrame?: number;
  activeDurationFrames?: number;
}
export interface BrandConnectionProps {
  nodes: BrandConnectionNode[];
  frame: number;
  fps?: number;
  flowDurationFrames?: number;
  flowColor?: string;
  style?: React.CSSProperties;
}

export const BrandConnection: React.FC<BrandConnectionProps> = ({
  nodes, frame, flowDurationFrames = 48, flowColor = "#27BFFF", style
}) => {
  if (nodes.length < 2) throw new Error("BrandConnection requires at least two connected tools");
  return <div data-brand-motion="connection" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: 12, width: "100%", ...style}}>
    {nodes.map((node, index) => {
      const start = node.activeFromFrame ?? index * Math.floor(flowDurationFrames / nodes.length);
      const logo = React.isValidElement(node.logo) && node.logo.type === "svg"
        ? React.cloneElement(node.logo as React.ReactElement<React.SVGProps<SVGSVGElement>>, {
            width: "100%", height: "100%", preserveAspectRatio: "xMidYMid meet",
            style: {...(node.logo.props as React.SVGProps<SVGSVGElement>).style, maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto"}
          })
        : node.logo;
      const active = interpolate(frame, [start, start + (node.activeDurationFrames ?? 18)], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      return <React.Fragment key={node.id}>
        <div data-brand-node={node.id} data-active={active > 0.5 ? "true" : "false"} style={{
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          minWidth: 96, gap: 9, padding: "12px 14px", borderRadius: 16,
          border: `1px solid ${active > 0.5 ? flowColor : "rgba(130,150,175,.3)"}`,
          background: active > 0.5 ? "rgba(34,145,225,.14)" : "rgba(120,140,160,.06)",
          boxShadow: active > 0.5 ? `0 0 22px ${flowColor}55` : "none",
          transform: `scale(${1 + active * 0.045})`
        }}>
          <span style={{display: "grid", placeItems: "center", width: 58, height: 58, maxWidth: 58, maxHeight: 58, lineHeight: 0}}>{logo}</span>
          <strong style={{fontSize: 16, lineHeight: 1.2}}>{node.name}</strong>
          <span data-brand-role={node.id} style={{fontSize: 12, padding: "4px 8px", borderRadius: 20, color: active > 0.5 ? flowColor : "#8997A8", background: active > 0.5 ? `${flowColor}18` : "rgba(120,140,160,.08)"}}>{node.role}</span>
        </div>
        {index < nodes.length - 1 && <div aria-hidden="true" style={{position: "relative", flex: 1, minWidth: 28, height: 3, background: "rgba(130,150,175,.24)", overflow: "hidden", borderRadius: 3}}>
          <div style={{position: "absolute", left: `${interpolate(frame, [index * flowDurationFrames, (index + 1) * flowDurationFrames], [-12, 112], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}%`, top: -4, width: 11, height: 11, borderRadius: "50%", background: flowColor, boxShadow: `0 0 12px ${flowColor}`}}/>
        </div>}
      </React.Fragment>;
    })}
  </div>;
};
