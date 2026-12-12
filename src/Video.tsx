import React from "react";
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig,interpolate} from "remotion";
import projectData from "../projects/luxury-gold/project.json";
import {validateProject} from "./director/schema";
import {buildTimeline} from "./director/timeline";
import {FilmGrain} from "./effects/FilmGrain";
import {CinematicWipe} from "./effects/Transitions";
import {Scene01} from "../projects/luxury-gold/scenes/scene_01";
import {Scene02} from "../projects/luxury-gold/scenes/scene_02";
import {Scene03} from "../projects/luxury-gold/scenes/scene_03";
import {Scene04} from "../projects/luxury-gold/scenes/scene_04";
import {Scene05} from "../projects/luxury-gold/scenes/scene_05";
import {Scene06} from "../projects/luxury-gold/scenes/scene_06";
const project=validateProject(projectData);
const components=[Scene01,Scene02,Scene03,Scene04,Scene05,Scene06];
export const LuxuryGoldVideo:React.FC=()=>{
 const {fps}=useVideoConfig(),timeline=buildTimeline(project),tracks=project.audio;
 const total=project.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*fps),0);
 const fade=(frame:number)=>Math.max(0,Math.min(1,frame/24,(total-frame)/36));
 return <AbsoluteFill style={{backgroundColor:"#050505"}}>
  {timeline.map(shot=>{const Component=components[shot.index];return <Sequence key={shot.id} from={shot.from} durationInFrames={shot.durationInFrames}><CinematicWipe durationInFrames={shot.durationInFrames} transitionFrames={shot.scene.transition.durationFrames} type={shot.scene.transition.type}><Component/></CinematicWipe></Sequence>;})}
  {tracks?.voiceover?<Audio src={staticFile(tracks.voiceover)} volume={fade}/>:null}
  {tracks?.soundtrack?<Audio src={staticFile(tracks.soundtrack)} volume={f=>fade(f)*0.22} loop/>:null}
  {tracks?.soundEffects?.map((cue,i)=><Sequence key={cue.src+"-"+i} from={cue.startFrame} durationInFrames={cue.durationFrames}><Audio src={staticFile(cue.src)} volume={f=>cue.volume*Math.max(0,Math.min(1,f/Math.max(1,Math.min(4,Math.floor(cue.durationFrames/3))),(cue.durationFrames-f)/Math.max(1,Math.min(4,Math.floor(cue.durationFrames/3)))))} /></Sequence>)}
  <FilmGrain opacity={0.035} seed={31}/>
 </AbsoluteFill>;
};
