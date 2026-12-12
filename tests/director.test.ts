import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {compileProject} from "../src/director/compile";
import {validateProject,totalFrames} from "../src/director/schema";
import {buildTimeline} from "../src/director/timeline";
const valid={
 slug:"test-film",title:"Test Film",creativeBrief:"A short cinematic product reveal.",language:"en" as const,width:1920 as const,height:1080 as const,fps:30 as const,
 scenes:[
  {id:"intro",durationSeconds:2,title:"Hello",preset:"luxury-title" as const,engine:"2d" as const,accent:"#C9A45C",action:"Reveal title",camera:{move:"push-in" as const,intensity:0.5},transition:{type:"gold-wipe" as const,durationFrames:12}},
  {id:"hero",durationSeconds:3,title:"Hero",preset:"product-reveal" as const,engine:"threejs" as const,accent:"#D6AE68",action:"Rotate product",camera:{move:"orbit" as const,intensity:0.8},transition:{type:"dissolve" as const,durationFrames:12}}
 ]
};
test("validates delivery profile and computes exact frame count",()=>{assert.equal(totalFrames(validateProject(valid)),150);});
test("timeline is contiguous and frame-accurate",()=>{const t=buildTimeline(validateProject(valid));assert.deepEqual(t.map(s=>[s.from,s.endExclusive]),[[0,60],[60,150]]);});
test("rejects duplicate ids, invalid engines and unsafe audio paths",()=>{
 assert.throws(()=>validateProject({...valid,scenes:[...valid.scenes,{...valid.scenes[0]}]}),/Invalid or duplicate/);
 assert.throws(()=>validateProject({...valid,scenes:[{...valid.scenes[0],engine:"web" as never},valid.scenes[1]]}),/Unsupported engine/);
 assert.throws(()=>validateProject({...valid,audio:{soundtrack:"../secret.mp3"}}),/Invalid audio/);
});
test("validates frame-synchronized sound effects",()=>{
 assert.doesNotThrow(()=>validateProject({...valid,audio:{soundEffects:[{src:"audio/hit.wav",startFrame:20,durationFrames:30,volume:0.6}]}}));
 assert.throws(()=>validateProject({...valid,audio:{soundEffects:[{src:"audio/hit.wav",startFrame:140,durationFrames:30,volume:0.6}]}}),/Invalid sound effect frame range/);
});
test("compiles independent executable scene modules and storyboard",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"mp-director-"));const input=join(dir,"brief.json");const out=join(dir,"project");
 try{
  await writeFile(input,JSON.stringify(valid));await compileProject(input,out);
  const project=JSON.parse(await readFile(join(out,"project.json"),"utf8"));
  const story=JSON.parse(await readFile(join(out,"storyboard.json"),"utf8"));
  const scene=await readFile(join(out,"scenes","scene_01.tsx"),"utf8");
  const blender=await readFile(join(out,"blender","scene_02.py"),"utf8");
  assert.equal(project.scenes.length,2);assert.equal(story.totalFrames,150);assert.equal(story.shots[1].engine,"threejs");
  assert.match(scene,/GeneratedScene/);assert.match(blender,/def build_scene/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
