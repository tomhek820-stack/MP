import React from "react";
import {Composition,registerRoot} from "remotion";
import {LuxuryGoldVideo} from "./Video";
import {ThreeVideo} from "./ThreeVideo";
import {MotionShowcase} from "./MotionShowcase";
import project from "../projects/luxury-gold/project.json";
const durationInFrames=project.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*project.fps),0);
const Root:React.FC=()=> <>
 <Composition id="MPLuxuryAd" component={LuxuryGoldVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
 <Composition id="MPMain" component={LuxuryGoldVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
 <Composition id="MPThree" component={ThreeVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
 <Composition id="MPMotionShowcase" component={MotionShowcase} durationInFrames={MOTION_SHOWCASE_FRAMES} fps={30} width={1920} height={1080}/>
</>;
const MOTION_SHOWCASE_FRAMES=10*90;
registerRoot(Root);
