import React,{useMemo} from "react";
import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame,useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {SceneSpec} from "../director/schema";
const CameraRig:React.FC<{frame:number;scene:SceneSpec}>=({frame,scene})=>{
 const {camera}=useThree();
 useFrame(()=>{
  const p=Math.min(1,frame/Math.max(1,scene.durationSeconds*30));
  const zoom=scene.camera.move==="push-in"?7.2-0.75*p*scene.camera.intensity:7.2;
  const pan=scene.camera.move==="pan-left"?-0.42*p:scene.camera.move==="pan-right"?0.42*p:scene.camera.move==="orbit"?Math.sin(p*Math.PI*2)*0.32*scene.camera.intensity:0;
  camera.position.set(pan,0.12,zoom);camera.lookAt(0,0.05,0);
 });
 return null;
};
const Gold3D:React.FC<{scene:SceneSpec}>=({scene})=>{
 const frame=useCurrentFrame();
 const turn=scene.camera.move==="orbit"?frame*0.008*scene.camera.intensity:frame*0.002;
 const scale=interpolate(frame,[0,24],[0.86,1],{extrapolateRight:"clamp"});
 const body=useMemo(()=>new RoundedBoxGeometry(1.52,2.05,0.72,8,0.13),[]);
 const liquid=useMemo(()=>new RoundedBoxGeometry(1.25,1.42,0.48,8,0.09),[]);
 const label=useMemo(()=>new RoundedBoxGeometry(1.18,0.64,0.045,6,0.035),[]);
 const cap=useMemo(()=>new RoundedBoxGeometry(0.62,0.46,0.62,8,0.09),[]);
 const dust=Array.from({length:44},(_,i)=>({x:Math.sin(i*17.13)*3.4,y:Math.cos(i*8.71)*2.1,z:Math.sin(i*3.3)*1.8,size:0.012+(i%4)*0.009}));
 return <AbsoluteFill style={{backgroundColor:"#080706"}}>
  <ThreeCanvas width={1920} height={1080} camera={{fov:34,position:[0,0.12,7.2]}} style={{position:"absolute",inset:0,backgroundColor:"#080706"}}>
   <CameraRig frame={frame} scene={scene}/>
   <ambientLight intensity={0.5}/>
   <directionalLight position={[4,5,6]} intensity={3.6} color="#fff1d1"/>
   <pointLight position={[-3,1,3]} intensity={100} color="#d49b43"/>
   <pointLight position={[2,-2,1]} intensity={75} color="#fff2cf"/>
   <group rotation={[0.025,turn,0]} scale={scale}>
    <mesh geometry={body} position={[0,-0.04,0]}>
     <meshPhysicalMaterial color="#b48a4d" metalness={0.72} roughness={0.18} clearcoat={1} clearcoatRoughness={0.07}/>
    </mesh>
    <mesh geometry={liquid} position={[0,-0.25,0.015]}>
     <meshPhysicalMaterial color="#9c5c20" metalness={0.38} roughness={0.2} clearcoat={0.8}/>
    </mesh>
    <mesh geometry={label} position={[0,-0.06,0.382]}>
     <meshStandardMaterial color="#100d09" metalness={0.28} roughness={0.3}/>
    </mesh>
    <mesh position={[0,-0.06,0.408]}>
     <boxGeometry args={[0.86,0.014,0.012]}/>
     <meshStandardMaterial color="#e7c27d" metalness={0.95} roughness={0.2}/>
    </mesh>
    <mesh position={[0,1.08,0]}>
     <cylinderGeometry args={[0.25,0.25,0.2,48]}/>
     <meshStandardMaterial color="#d7b16b" metalness={0.92} roughness={0.18}/>
    </mesh>
    <mesh geometry={cap} position={[0,1.4,0]}>
     <meshPhysicalMaterial color="#e1bd78" metalness={0.96} roughness={0.13} clearcoat={1}/>
    </mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,1.17,0]}>
     <torusGeometry args={[0.31,0.025,12,72]}/>
     <meshStandardMaterial color="#fff0c8" metalness={1} roughness={0.12}/>
    </mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,-0.12,0]}>
     <torusGeometry args={[1.55,0.014,8,128]}/>
     <meshStandardMaterial color="#d5a34e" metalness={0.94} roughness={0.17} emissive="#4a2d0b" emissiveIntensity={0.25}/>
    </mesh>
   </group>
   {dust.map((p,i)=><mesh key={i} position={[p.x,p.y,p.z]}><sphereGeometry args={[p.size,6,6]}/><meshBasicMaterial color={i%3===0?"#ffe2a0":"#b8873c"} transparent opacity={0.65}/></mesh>)}
  </ThreeCanvas>
  <div style={{position:"absolute",top:"13%",left:0,right:0,textAlign:"center",fontSize:16,letterSpacing:12,color:"#b99760"}}>A U R E L  /  OBJECTS OF QUIET LUXURY</div>
  <div style={{position:"absolute",bottom:"12%",left:0,right:0,textAlign:"center",fontSize:42,fontWeight:500,letterSpacing:7,color:"#f0dfbf",textShadow:"0 4px 35px #c38a3477"}}>{scene.title}</div>
  {scene.subtitle?<div style={{position:"absolute",bottom:"7%",left:0,right:0,textAlign:"center",fontSize:19,letterSpacing:5,color:"#b99a69"}}>{scene.subtitle}</div>:null}
 </AbsoluteFill>;
};
const Graphic2D:React.FC<{scene:SceneSpec}>=({scene})=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();
 const progress=interpolate(frame,[0,Math.min(26,fps)],[0,1],{extrapolateRight:"clamp"});
 const drift=Math.sin(frame/38)*18,isTitle=scene.preset==="luxury-title"||scene.preset==="hero-endcard";
 const big=scene.preset==="kinetic-type"?88:scene.preset==="feature-orbit"?74:scene.preset==="material-closeup"?62:96;
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 46%, #21190e 0%, #0d0b08 43%, #050505 100%)",color:"#f6e8c8",overflow:"hidden"}}>
  <AbsoluteFill style={{opacity:0.35,backgroundImage:"linear-gradient(115deg,transparent 48%,#c79b4b22 49%,transparent 50%),linear-gradient(25deg,transparent 48%,#c79b4b18 49%,transparent 50%)",backgroundSize:"170px 170px",transform:`translateX(${drift}px)`}}/>
  <div style={{position:"absolute",inset:72,border:"1px solid #b58a4a55"}}/>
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
