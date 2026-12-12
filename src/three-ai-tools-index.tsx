import React from "react";
import {Composition,registerRoot} from "remotion";
import {ThreeAITools} from "../projects/three-ai-tools/Video";
const Root:React.FC=()=> <Composition id="MPThreeAITools" component={ThreeAITools} durationInFrames={1200} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
