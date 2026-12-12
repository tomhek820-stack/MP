import React from "react";
import {AbsoluteFill, Composition, Sequence, useCurrentFrame, useVideoConfig} from "remotion";
import {MOTION_PRESETS} from "../motion/presets";
import {getMotionStyle} from "../motion/style";

const FRAMES_PER_MOTION = 90;

const MotionCard: React.FC<{name: (typeof MOTION_PRESETS)[number]["name"]; label: string; description: string}> = ({name, label, description}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const style = getMotionStyle(name, frame, {
    totalFrames: FRAMES_PER_MOTION,
    durationInFrames: 24,
    exitFrames: 18,
    distance: 110,
    scaleFrom: 0.62,
    blurPx: 22,
    rotationDeg: -18,
    easing: "ease-out",
  });

  return (
    <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 42%, #18283c 0%, #080d16 48%, #03060b 100%)", color: "#f4f7fb", fontFamily: "Arial, sans-serif", alignItems: "center", justifyContent: "center"}}>
      <div style={{position: "absolute", top: 78, left: 110, right: 110, display: "flex", justifyContent: "space-between", color: "#7f9bb8", fontSize: 24, letterSpacing: 5}}>
        <span>MP / MOTION SYSTEM</span><span>10 PRESETS</span>
      </div>
      <div style={{...style, width: width * 0.72, textAlign: "center"}}>
        <div style={{fontSize: 34, color: "#36d6ff", letterSpacing: 8, marginBottom: 30}}>MOTION {String(MOTION_PRESETS.findIndex((item) => item.name === name) + 1).padStart(2, "0")}</div>
        <div style={{fontSize: 112, fontWeight: 800, lineHeight: 1.08, letterSpacing: 1}}>{label.toUpperCase()}</div>
        <div style={{fontSize: 32, color: "#a8b8c9", marginTop: 28}}>{description}</div>
      </div>
      <div style={{position: "absolute", bottom: 78, left: 110, right: 110, display: "flex", justifyContent: "space-between", alignItems: "center", color: "#6f879e", fontSize: 22, letterSpacing: 3}}>
        <span>ENTER / HOLD / EXIT</span><span>{name}</span>
      </div>
      <div style={{position: "absolute", bottom: 0, left: 0, height: 5, width: `${Math.min(100, (frame / FRAMES_PER_MOTION) * 100)}%`, background: "linear-gradient(90deg, #168dff, #36d6ff)"}}/>
    </AbsoluteFill>
  );
};

export const MotionShowcase: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: "#03060b"}}>
    {MOTION_PRESETS.map((preset, index) => (
      <Sequence key={preset.name} from={index * FRAMES_PER_MOTION} durationInFrames={FRAMES_PER_MOTION}>
        <MotionCard name={preset.name} label={preset.label} description={preset.description}/>
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const MotionShowcaseComposition: React.FC = () => <MotionShowcase />;
