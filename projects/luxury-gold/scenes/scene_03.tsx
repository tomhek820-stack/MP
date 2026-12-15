import React from "react";
import {GeneratedScene} from "../../../src/runtime/GeneratedScene";
import type {SceneSpec} from "../../../src/director/schema";
import project from "../project.json";
const scene=project.scenes[2] as unknown as SceneSpec;
export const Scene03:React.FC=()=> <GeneratedScene scene={scene}/>;
export default Scene03;
