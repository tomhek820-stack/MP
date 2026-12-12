import React from "react";
import {Composition,registerRoot} from "remotion";
import {ThreeAITools} from "../projects/three-ai-tools/Video";
import {voiceTiming} from "./three-ai-tools-timing";

const Root:React.FC=()=> <Composition id="MPThreeAITools" component={ThreeAITools}
  durationInFrames={voiceTiming.totalFrames} fps={30} width={1080} height={1920}
  defaultProps={{timing:voiceTiming}}
/>;
registerRoot(Root);
