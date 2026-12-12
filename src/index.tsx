import React from "react";
import {Composition, registerRoot} from "remotion";
import {MainVideo} from "./Video";
import {ThreeVideo} from "./ThreeVideo";
import project from "../projects/demo/project.json";

const durationInFrames = project.scenes.reduce((n, scene) => n + Math.round(scene.durationSeconds * project.fps), 0);

const Root: React.FC = () => <>
  <Composition id="MPMain" component={MainVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height} />
  <Composition id="MPThree" component={ThreeVideo} durationInFrames={durationInFrames} fps={project.fps} width={project.width} height={project.height} />
</>;

registerRoot(Root);
