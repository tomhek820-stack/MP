import React from "react";
import {GeneratedScene} from "../../../src/runtime/GeneratedScene";
import type {SceneSpec} from "../../../src/director/schema";
import project from "../project.json";
const scene=project.scenes[4] as unknown as SceneSpec;
export const Scene05:React.FC=()=> <GeneratedScene scene={scene}/>;
export default Scene05;
