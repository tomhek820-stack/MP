import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";

export const FilmGrain: React.FC<{opacity?: number; seed?: number}> = ({opacity = 0.08, seed = 17}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 37 + seed * 13) % 100;
  return <AbsoluteFill style={{pointerEvents: "none", opacity, mixBlendMode: "soft-light", backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%3D%220 0 180 180%22 xmlns=%3D%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%3D%22n%22%3E%3CfeTurbulence type=%3D%22fractalNoise%22 baseFrequency=%3D%22.9%22 numOctaves=%3D%224%22 stitchTiles=%3D%22stitch%22/%3E%3C/filter%3E%3Crect width=%3D%22100%25%22 height=%3D%22100%25%22 filter=%3D%22url(%23n)%22 opacity=%3D%22.5%22/%3E%3C/svg%3E')", transform: `translate(${offset % 3}px,${offset % 5}px)`}} />;
};
