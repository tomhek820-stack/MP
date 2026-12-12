import React from "react";
import {Composition,registerRoot} from "remotion";
import {readFileSync} from "node:fs";
import {ThreeAITools} from "../projects/three-ai-tools/Video";

type Timing={totalFrames:number;scenes:Array<{id:string;text:string;startFrame:number;endFrame:number}>};
const readTiming=():Timing=>JSON.parse(readFileSync("out/three-ai-tools/voice-timing.json","utf8"));
const Root:React.FC=()=> <Composition id="MPThreeAITools" component={ThreeAITools}
  durationInFrames={1200} fps={30} width={1080} height={1920}
  defaultProps={{timing:{totalFrames:1200,scenes:[]}}}
  calculateMetadata={async()=>{const timing=readTiming();return {durationInFrames:timing.totalFrames,props:{timing}};}}
/>;
registerRoot(Root);
