import React from "react";
import {AbsoluteFill,interpolate,useCurrentFrame} from "remotion";
type TransitionType="gold-wipe"|"dissolve"|"cut";
export const CinematicWipe:React.FC<{children:React.ReactNode;durationInFrames:number;transitionFrames?:number;type?:TransitionType}>=({children,durationInFrames,transitionFrames,type="gold-wipe"})=>{
 const frame=useCurrentFrame(),span=Math.max(1,Math.min(transitionFrames??18,Math.floor(durationInFrames/2)));
 if(type==="cut"||transitionFrames===0)return <AbsoluteFill>{children}</AbsoluteFill>;
 const p=interpolate(frame,[0,span],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <AbsoluteFill style={{opacity:type==="dissolve"?p:1,clipPath:type==="gold-wipe"?`inset(0 ${(1-p)*100}% 0 0)`:"none"}}>
  {children}
  {type==="gold-wipe"&&p<1?<AbsoluteFill style={{left:`${p*100-1}%`,width:5,background:"linear-gradient(90deg,transparent,#f2d59b,#a8782e,transparent)",boxShadow:"0 0 35px #d5ad67"}}/>:null}
 </AbsoluteFill>;
};
