import React from "react";
import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {SceneSpec} from "../director/schema";
const Gold3D:React.FC<{scene:SceneSpec}> = ({scene})=>{
 const frame=useCurrentFrame();
 const turn=scene.camera.move==="orbit"?frame*0.012:frame*0.004;
 const scale=interpolate(frame,[0,24],[0.82,1],{extrapolateRight:"clamp"});
 const dust=Array.from({length:64},(_,i)=>({x:Math.sin(i*17.13)*3.5,y:Math.cos(i*8.71)*2.2,z:Math.sin(i*3.3)*1.8,size:0.012+(i%4)*0.009}));
 return <ThreeCanvas width={1920} height={1080} camera={{fov:34,position:[0,0,7]}} style={{backgroundColor:"#080706"}}>
  <ambientLight intensity={0.42}/>
  <directionalLight position={[4,5,6]} intensity={3.4} color="#fff1d1"/>
  <pointLight position={[-3,1,3]} intensity={90} color="#d49b43"/>
  <pointLight position={[2,-2,1]} intensity={65} color="#fff2cf"/>
  <group rotation={[0.08,turn,0.04]} scale={scale}>
   <mesh position={[0,-0.12,0]}>
    <cylinderGeometry args={[0.78,0.86,2.1,96,1,false]}/>
    <meshPhysicalMaterial color="#c49a55" metalness={0.92} roughness={0.19} clearcoat={1} clearcoatRoughness={0.08}/>
   </mesh>
   <mesh position={[0,1.12,0]}>
    <cylinderGeometry args={[0.34,0.34,0.42,64]}/>
    <meshStandardMaterial color="#f4d18a" metalness={1} roughness={0.13}/>
   </mesh>
   <mesh position={[0,0.05,0.79]}>
    <boxGeometry args={[1.18,0.68,0.025]}/>
    <meshStandardMaterial color="#120e08" metalness={0.25} roughness={0.32}/>
   </mesh>
   <mesh position={[0,0.05,0.81]}>
    <boxGeometry args={[0.92,0.018,0.012]}/>
    <meshStandardMaterial color="#e4c17b" metalness={0.8} roughness={0.22}/>
   </mesh>
   <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0]}>
    <torusGeometry args={[1.48,0.012,8,128]}/>
    <meshStandardMaterial color="#d5a34e" metalness={0.9} roughness={0.2} emissive="#4a2d0b" emissiveIntensity={0.25}/>
   </mesh>
  </group>
  {dust.map((p,i)=><mesh key={i} position={[p.x,p.y,p.z]}><sphereGeometry args={[p.size,6,6]}/><meshBasicMaterial color={i%3===0?"#ffe2a0":"#b8873c"} transparent opacity={0.65}/></mesh>)}
 </ThreeCanvas>;
};
const Graphic2D:React.FC<{scene:SceneSpec}> = ({scene})=>{
 const frame=useCurrentFrame(); const {fps}=useVideoConfig();
 const progress=interpolate(frame,[0,Math.min(26,fps)], [0,1],{extrapolateRight:"clamp"});
 const drift=Math.sin(frame/38)*18;
 const isTitle=scene.preset==="luxury-title"||scene.preset==="hero-endcard";
 const big=scene.preset==="kinetic-type"?88:scene.preset==="feature-orbit"?74:scene.preset==="material-closeup"?62:96;
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 46%, #21190e 0%, #0d0b08 43%, #050505 100%)",color:"#f6e8c8",overflow:"hidden"}}>
  <AbsoluteFill style={{opacity:0.35,backgroundImage:"linear-gradient(115deg,transparent 48%,#c79b4b22 49%,transparent 50%),linear-gradient(25deg,transparent 48%,#c79b4b18 49%,transparent 50%)",backgroundSize:"170px 170px",transform:`translateX(${drift}px)`}}/>
  <div style={{position:"absolute",inset:72,border:"1px solid #b58a4a55",clipPath:"polygon(0 0,100% 0,100% 100%,0 100%)"}}/>
  <div style={{position:"absolute",left:"50%",top:"50%",width:620,height:620,border:"1px solid #d3ad6a44",borderRadius:"50%",transform:`translate(-50%,-50%) scale(${0.84+progress*0.16}) rotate(${frame*0.12}deg)`,boxShadow:"0 0 90px #c38a3420"}}/>
  <div style={{position:"absolute",left:"50%",top:"50%",width:470,height:470,border:"1px solid #d3ad6a33",borderRadius:"50%",transform:`translate(-50%,-50%) rotate(${-frame*0.18}deg)`}}/>
  <div style={{position:"absolute",left:0,right:0,top:"18%",textAlign:"center",fontSize:15,letterSpacing:12,color:"#b99760"}}>ATELIER  /  NO. 01</div>
  <div style={{position:"absolute",left:120,right:120,top:"42%",textAlign:"center",transform:`translateY(${(1-progress)*70}px) scale(${0.94+progress*0.06})`,opacity:progress}}>
   <div style={{fontSize:big,fontWeight:600,letterSpacing:isTitle?12:5,lineHeight:1.08,color:"#f3dfb6",textShadow:"0 8px 50px #b8843655"}}>{scene.title}</div>
   {scene.subtitle?<div style={{marginTop:30,fontSize:26,letterSpacing:5,color:"#c6a875"}}>{scene.subtitle}</div>:null}
   <div style={{height:2,width:150,background:"#c59b55",margin:"38px auto",boxShadow:"0 0 24px #d4a85e"}}/>
   <div style={{fontSize:17,letterSpacing:7,color:"#9e855e"}}>{scene.action.toUpperCase()}</div>
  </div>
  <div style={{position:"absolute",bottom:88,left:0,right:0,textAlign:"center",fontSize:13,letterSpacing:8,color:"#927b57"}}>OBJECTS OF QUIET LUXURY</div>
  {Array.from({length:34},(_,i)=><div key={i} style={{position:"absolute",left:`${(i*37)%100}%`,top:`${(i*61)%100}%`,width:i%4===0?3:2,height:i%4===0?3:2,borderRadius:"50%",background:"#e5c27f",opacity:0.12+((i+frame)%9)/35,boxShadow:"0 0 8px #d5a34e"}}/> )}
 </AbsoluteFill>;
};
export const GeneratedScene:React.FC<{scene:SceneSpec}>=({scene})=>scene.engine==="threejs"?<Gold3D scene={scene}/>:<Graphic2D scene={scene}/>;
