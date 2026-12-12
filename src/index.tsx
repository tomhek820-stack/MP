import React from "react";
import {Composition,registerRoot} from "remotion";
import {LuxuryGoldVideo} from "./Video";
import {ThreeVideo} from "./ThreeVideo";
import project from "../projects/luxury-gold/project.json";
const durationInFrames=project.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*project.fps),0);
const Root:React.FC=()=> <>
 <Composition id="MPLuxuryAd" component={LuxuryGoldVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
 <Composition id="MPMain" component={LuxuryGoldVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
 <Composition id="MPThree" component={ThreeVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height}/>
</>;
registerRoot(Root);
