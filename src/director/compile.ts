import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {normalizeProject,ProjectSpec,totalFrames} from "./schema";
import {buildTimeline,formatTime} from "./timeline";
const sceneSource=(index:number)=>`import React from "react";
import {GeneratedScene} from "../../../src/runtime/GeneratedScene";
import type {SceneSpec} from "../../../src/director/schema";
import project from "../project.json";
const scene = project.scenes[${index}] as unknown as SceneSpec;
export const Scene${String(index+1).padStart(2,"0")}: React.FC = () => <GeneratedScene scene={scene} />;
export default Scene${String(index+1).padStart(2,"0")};
`;
const blenderSource=(id:string,title:string,action:string)=>`"""Generated Blender shot manifest. Extend this shot with scene-specific geometry and animation."""
import bpy
SCENE_ID = ${JSON.stringify(id)}
SHOT_TITLE = ${JSON.stringify(title)}
SHOT_ACTION = ${JSON.stringify(action)}
def build_scene():
    collection = bpy.data.collections.new("MP_" + SCENE_ID)
    bpy.context.scene.collection.children.link(collection)
    bpy.ops.object.camera_add(location=(4.0, -7.0, 2.8))
    camera = bpy.context.object
    camera.name = "MP_" + SCENE_ID + "_Camera"
    camera.data.lens = 55
    camera.rotation_euler = (0.0, 0.0, 0.0)
    return camera
if __name__ == "__main__":
    build_scene()
`;
export async function compileProject(inputPath:string,outputDir:string):Promise<ProjectSpec>{
 const project=normalizeProject(JSON.parse(await readFile(resolve(inputPath),"utf8")) as unknown, resolve(inputPath).split("/").slice(-2, -1)[0]);
 const target=resolve(outputDir), scenesDir=join(target,"scenes"), blenderDir=join(target,"blender");
 await Promise.all([mkdir(scenesDir,{recursive:true}),mkdir(blenderDir,{recursive:true}),mkdir(join(target,"assets"),{recursive:true}),mkdir(join(target,"audio"),{recursive:true}),mkdir(join(target,"render"),{recursive:true})]);
 await writeFile(join(target,"project.json"),JSON.stringify(project,null,2)+"\n");
 const timeline=buildTimeline(project);
 const storyboard={title:project.title,slug:project.slug,creativeBrief:project.creativeBrief,language:project.language,profile:{width:project.width,height:project.height,fps:project.fps},durationSeconds:totalFrames(project)/project.fps,totalFrames:totalFrames(project),shots:timeline.map(t=>({id:t.id,index:t.index+1,engine:t.scene.engine,preset:t.scene.preset,startFrame:t.from,endFrameExclusive:t.endExclusive,durationFrames:t.durationInFrames,start:formatTime(t.from,project.fps),end:formatTime(t.endExclusive,project.fps),title:t.scene.title,subtitle:t.scene.subtitle,action:t.scene.action,camera:t.scene.camera,transition:t.scene.transition,visualMetaphor:t.scene.visualMetaphor,visualStyle:t.scene.visualStyle,cameraMotivation:t.scene.cameraMotivation,transitionOut:t.scene.transitionOut,narrationSegment:t.scene.narrationSegment,assets:t.scene.assets,qaExpectations:t.scene.qaExpectations}))};
 await writeFile(join(target,"storyboard.json"),JSON.stringify(storyboard,null,2)+"\n");
 const rows=timeline.map(t=>`| ${t.index+1} | ${t.id} | ${t.scene.engine} | ${t.from}–${t.endExclusive-1} | ${t.durationInFrames} | ${t.scene.camera.move} | ${t.scene.title} |`);
 const md=[`# ${project.title}`,"",project.creativeBrief,"",`- ${project.width}×${project.height} @ ${project.fps} FPS`,`- ${(totalFrames(project)/project.fps).toFixed(2)} seconds / ${totalFrames(project)} frames`,"","| # | Shot | Engine | Frames | Duration | Camera | Title |","|---:|---|---|---:|---:|---|---|",...rows,"","## Production truth","", "- This offline Director compiler is deterministic rule-based tooling; it does not call an LLM.", "- Scene modules are generated from the validated shot plan and use the shared executable renderer.", "- Audio paths are optional and must resolve under public/ at render time."].join("\n");
 await writeFile(join(target,"storyboard.md"),md+"\n");
 for(let i=0;i<project.scenes.length;i++){
  const scene=project.scenes[i];
  await writeFile(join(scenesDir,`scene_${String(i+1).padStart(2,"0")}.tsx`),sceneSource(i));
  if(scene.engine!=="2d") await writeFile(join(blenderDir,`scene_${String(i+1).padStart(2,"0")}.py`),blenderSource(scene.id,scene.title,scene.action));
 }
 return project;
}
