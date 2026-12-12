import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from "remotion";
import {MOTION_PRESETS} from "../motion/presets";
import type {MotionCategory,MotionName} from "../motion/types";
import {getMotionStyle} from "../motion/style";
const FRAMES=60;
const Card:React.FC<{name:MotionName;label:string;description:string;index:number;category:MotionCategory}> = ({name,label,description,index,category})=>{
 const frame=useCurrentFrame(),{width}=useVideoConfig();
 const style=getMotionStyle(name,frame,{totalFrames:FRAMES,durationInFrames:18,exitFrames:14,distance:130,scaleFrom:.55,blurPx:24,rotationDeg:-28,easing:"ease-out"});
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#182d45,#070c15 55%,#020409)",color:"#f7fbff",fontFamily:"Arial,sans-serif",alignItems:"center",justifyContent:"center"}}>
  <div style={{position:"absolute",top:64,left:70,right:70,display:"flex",justifyContent:"space-between",fontSize:20,letterSpacing:4,color:"#8ca7c4"}}><span>MP / MOTION SYSTEM 2.0</span><span>{category.toUpperCase()} · {String(index+1).padStart(2,"0")}</span></div>
  <div style={{...style,width:width*.82,textAlign:"center"}}>
   <div style={{fontSize:25,color:"#39d7ff",letterSpacing:7,marginBottom:30}}>MOTION STUDY</div>
   <div style={{fontSize:92,fontWeight:900,lineHeight:1.08}}>{label.toUpperCase()}</div>
   <div style={{fontSize:27,color:"#a7bbd0",marginTop:28}}>{description}</div>
   <div style={{fontSize:18,color:"#607c98",marginTop:24,letterSpacing:2}}>{name}</div>
  </div>
  <div style={{position:"absolute",bottom:70,left:70,right:70,display:"flex",justifyContent:"space-between",fontSize:18,color:"#6f8ba7",letterSpacing:3}}><span>FRAME-BASED / DETERMINISTIC</span><span>ENTRY · HOLD · EXIT</span></div>
  <div style={{position:"absolute",bottom:0,left:0,height:5,width:`${Math.min(100,frame/FRAMES*100)}%`,background:"linear-gradient(90deg,#168dff,#35e4f4)"}}/>
 </AbsoluteFill>;
};
export const MotionShowcase:React.FC<{category?:MotionCategory}> = ({category})=>{
 const selected=category?MOTION_PRESETS.filter(p=>p.category===category):MOTION_PRESETS;
 return <AbsoluteFill style={{background:"#020409"}}>{selected.map((p,i)=><Sequence key={p.name} from={i*FRAMES} durationInFrames={FRAMES}><Card name={p.name} label={p.label} description={p.description} category={p.category} index={i}/></Sequence>)}</AbsoluteFill>;
};
export const showcaseFrames=(category:MotionCategory)=>MOTION_PRESETS.filter(p=>p.category===category).length*FRAMES;
