import React from "react";
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {FilmGrain} from "./effects/FilmGrain";
import {CinematicWipe} from "./effects/Transitions";
import projectData from "../projects/demo/project.json";
import {validateProject} from "./director/schema";

const project = validateProject(projectData);

const Scene: React.FC<{title: string; subtitle?: string; accent: string; preset: string}> = ({title, subtitle, accent, preset}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: "clamp"});
  const exit = interpolate(frame, [Math.max(20, fps * 2.4), fps * 3], [1, 0.92], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const scale = preset === "reveal" ? interpolate(frame, [0, fps * 3], [1.18, 1]) : interpolate(frame, [0, fps * 3], [0.94, 1]);
  return <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 45%, #14243b 0%, #070a12 58%, #03050a 100%)", color: "#fff", justifyContent: "center", alignItems: "center", opacity: enter * exit}}>
    <div style={{position: "absolute", width: 950, height: 950, borderRadius: "50%", border: `1px solid ${accent}35`, boxShadow: `0 0 120px ${accent}20`, transform: `scale(${1 + Math.sin(frame / 28) * 0.025})`}} />
    <div style={{width: 1500, textAlign: "center", transform: `scale(${scale}) translateY(${(1 - enter) * 60}px)`, zIndex: 1}}>
      <div style={{fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 104, letterSpacing: 2, lineHeight: 1.08, textShadow: `0 0 42px ${accent}55`}}>{title}</div>
      {subtitle ? <div style={{marginTop: 38, fontFamily: "Arial, sans-serif", fontSize: 38, color: "#b8c5d8", letterSpacing: 1}}>{subtitle}</div> : null}
      <div style={{width: 180, height: 5, borderRadius: 5, background: accent, margin: "52px auto 0", boxShadow: `0 0 30px ${accent}`}} />
    </div>
    <div style={{position: "absolute", bottom: 74, fontSize: 18, color: "#66758c", letterSpacing: 5}}>MP  /  MOTION PRODUCTION</div>
  </AbsoluteFill>;
};

export const MainVideo: React.FC = () => {
  let from = 0;
  const sequences = project.scenes.map((scene) => {
    const durationInFrames = Math.round(scene.durationSeconds * project.fps);
    const start = from;
    from += durationInFrames;
    return <Sequence key={scene.id} from={start} durationInFrames={durationInFrames}>
      <CinematicWipe durationInFrames={durationInFrames}>
        <Scene title={scene.title} subtitle={scene.subtitle} accent={scene.accent ?? "#00D9FF"} preset={scene.preset} />
      </CinematicWipe>
    </Sequence>;
  });
  return <AbsoluteFill>
    {sequences}
    {project.voiceover ? <Audio src={staticFile(project.voiceover)} volume={1} /> : null}
    {project.soundtrack ? <Audio src={staticFile(project.soundtrack)} volume={0.18} loop /> : null}
    <FilmGrain />
  </AbsoluteFill>;
};
