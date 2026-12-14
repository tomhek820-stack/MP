import React from "react";
import {Composition,registerRoot} from "remotion";
import {AIToolsShowcase} from "./AIToolsShowcase";
import {motionTiming} from "./three-ai-tools-motion-timing";
const Root:React.FC=()=> <Composition id="MPThreeAITools" component={AIToolsShowcase}
 durationInFrames={motionTiming.totalFrames} fps={motionTiming.fps} width={1080} height={1920}
 defaultProps={{timing:motionTiming}}/>;
registerRoot(Root);
