export type SceneEngine="2d"|"threejs"|"blender";
export type ScenePreset="luxury-title"|"product-reveal"|"kinetic-type"|"feature-orbit"|"material-closeup"|"hero-endcard";
export interface SceneSpec{
 id:string;durationSeconds:number;title:string;subtitle?:string;preset:ScenePreset;engine:SceneEngine;accent:string;action:string;
 camera:{move:"push-in"|"orbit"|"pan-left"|"pan-right"|"locked";intensity:number};
 transition:{type:"gold-wipe"|"dissolve"|"cut";durationFrames:number};
}
export interface SoundEffectSpec{src:string;startFrame:number;durationFrames:number;volume:number}
export interface ProjectAudio{voiceover?:string;soundtrack?:string;soundEffects?:SoundEffectSpec[]}
export interface ProjectSpec{slug:string;title:string;creativeBrief:string;language:"ar"|"en";width:1920;height:1080;fps:30;scenes:SceneSpec[];audio?:ProjectAudio}
const presets:ScenePreset[]=["luxury-title","product-reveal","kinetic-type","feature-orbit","material-closeup","hero-endcard"];
const engines:SceneEngine[]=["2d","threejs","blender"];
const safeAsset=(v:string)=>v.length>0&&!v.startsWith("/")&&!v.split(/[\\/]/).includes("..")&&!v.includes("\\");
export function validateProject(input:unknown):ProjectSpec{
 if(!input||typeof input!=="object"||Array.isArray(input))throw new Error("Project must be a JSON object");
 const p=input as Partial<ProjectSpec>;
 if(!p.slug||!/^[a-z0-9][a-z0-9-]{1,39}$/.test(p.slug))throw new Error("slug must be a lowercase project identifier");
 if(!p.title||typeof p.title!=="string"||p.title.length>120)throw new Error("title is required (max 120 characters)");
 if(!p.creativeBrief||typeof p.creativeBrief!=="string"||p.creativeBrief.trim().length<12)throw new Error("creativeBrief must describe the production");
 if(p.language!=="ar"&&p.language!=="en")throw new Error("language must be ar or en");
 if(p.width!==1920||p.height!==1080||p.fps!==30)throw new Error("Only 1920x1080 at 30 FPS is currently supported");
 if(!Array.isArray(p.scenes)||p.scenes.length<2||p.scenes.length>40)throw new Error("A project requires 2–40 scenes");
 const ids=new Set<string>();
 for(const [i,s] of p.scenes.entries()){
  if(!s||typeof s!=="object")throw new Error(`scenes[${i}] must be an object`);
  if(!/^[a-z0-9][a-z0-9-]{0,39}$/.test(s.id)||ids.has(s.id))throw new Error(`Invalid or duplicate scene id: ${s.id}`);ids.add(s.id);
  if(!Number.isFinite(s.durationSeconds)||s.durationSeconds<=0||s.durationSeconds>120)throw new Error(`Invalid duration for ${s.id}`);
  if(!s.title||typeof s.title!=="string"||!s.action||typeof s.action!=="string")throw new Error(`Scene ${s.id} requires title and action`);
  if(!presets.includes(s.preset))throw new Error(`Unsupported preset for ${s.id}`);
  if(!engines.includes(s.engine))throw new Error(`Unsupported engine for ${s.id}`);
  if(!/^#[0-9a-fA-F]{6}$/.test(s.accent))throw new Error(`Invalid accent for ${s.id}`);
  if(!s.camera||!["push-in","orbit","pan-left","pan-right","locked"].includes(s.camera.move)||!Number.isFinite(s.camera.intensity)||s.camera.intensity<0||s.camera.intensity>2)throw new Error(`Invalid camera plan for ${s.id}`);
  if(!s.transition||!["gold-wipe","dissolve","cut"].includes(s.transition.type)||!Number.isInteger(s.transition.durationFrames)||s.transition.durationFrames<0||s.transition.durationFrames>Math.floor(s.durationSeconds*15))throw new Error(`Invalid transition for ${s.id}`);
 }
 if(p.audio){
  for(const key of ["voiceover","soundtrack"] as const){const v=p.audio[key];if(v!==undefined&&(typeof v!=="string"||!safeAsset(v)))throw new Error(`Invalid audio asset path: ${key}`);}
  const total=p.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*p.fps!),0);
  for(const cue of p.audio.soundEffects??[]){
   if(!cue||typeof cue.src!=="string"||!safeAsset(cue.src))throw new Error("Invalid sound effect path");
   if(!Number.isInteger(cue.startFrame)||cue.startFrame<0||!Number.isInteger(cue.durationFrames)||cue.durationFrames<1||cue.startFrame+cue.durationFrames>total)throw new Error("Invalid sound effect frame range");
   if(!Number.isFinite(cue.volume)||cue.volume<0||cue.volume>1)throw new Error("Sound effect volume must be between 0 and 1");
  }
 }
 return p as ProjectSpec;
}
export const totalFrames=(p:ProjectSpec):number=>p.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*p.fps),0);
