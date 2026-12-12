import React from "react";
import {Composition,registerRoot} from "remotion";
import {ThreeAITools} from "../projects/three-ai-tools/Video";
import {motionTiming} from "./three-ai-tools-motion-timing";

const Root:React.FC=()=> <Composition id="MPThreeAITools" component={ThreeAITools}
  durationInFrames={motionTiming.totalFrames} fps={motionTiming.fps} width={1080} height={1920}
  defaultProps={{timing:motionTiming}}
/>;
registerRoot(Root);
