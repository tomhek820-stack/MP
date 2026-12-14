import React from "react";
import {Composition,registerRoot} from "remotion";
import {ReferenceRebrandVideo} from "./Video";
const Root:React.FC=()=> <Composition id="MPReferenceRebrand" component={ReferenceRebrandVideo} durationInFrames={3981} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
