import React from "react";
import {AbsoluteFill,useCurrentFrame} from "remotion";
import {normalizedBarHeight,progressAtFrame,quadraticPoint} from "./visual-language";
const C={ink:"#06101D",panel:"#0C2034",white:"#F4F8FF",cyan:"#45E5F5",blue:"#278BFF",green:"#65E0B0",amber:"#FFC36D"};
const label:React.CSSProperties={fontFamily:"Cairo,Arial,sans-serif",color:C.white,direction:"rtl",textShadow:"0 3px 16px #0009"};
const Surface:React.FC<{children:React.ReactNode}> = ({children})=><AbsoluteFill style={{overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",background:"radial-gradient(ellipse at 50% 42%,#142D45 0%,#081522 48%,#030811 100%)"}}>{children}</AbsoluteFill>;
export const DataFlowVisual:React.FC<{source?:string;destination?:string;accent?:string}>=({source="الجهاز",destination="الخادم",accent=C.cyan})=>{
 const f=useCurrentFrame(),p=progressAtFrame(f,120,8,34),point=quadraticPoint((f%96)/96,[250,900],[540,560],[830,900]);
 return <Surface><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
  <path d="M250 900 Q540 560 830 900" stroke={accent} strokeWidth="5" fill="none" opacity=".42" strokeDasharray="12 18"/>
  <path d="M250 900 Q540 560 830 900" stroke={accent} strokeWidth="2" fill="none" strokeDasharray="520" strokeDashoffset={520*(1-p)} opacity=".9"/>
  {[{x:250,y:900,t:source},{x:830,y:900,t:destination}].map(n=><g key={n.t}><circle cx={n.x} cy={n.y} r="92" fill={C.panel} stroke={accent} strokeWidth="4"/><circle cx={n.x} cy={n.y} r="70" fill="none" stroke={accent} strokeOpacity=".25" strokeWidth="2"/><text x={n.x} y={n.y+155} fill={C.white} textAnchor="middle" fontSize="34" fontFamily="Arial">{n.t}</text><circle cx={n.x} cy={n.y} r="15" fill={accent}/></g>)}
  <circle cx={point[0]} cy={point[1]} r="20" fill={C.white}/><circle cx={point[0]} cy={point[1]} r="38" fill={accent} opacity=".18"/>
 </svg></Surface>;
};
export const ProcessVisual:React.FC<{steps:readonly string[];accent?:string}>=({steps,accent=C.cyan})=>{
 const f=useCurrentFrame();
 return <Surface><div style={{width:850,display:"flex",flexDirection:"column",gap:26}}>
 {steps.map((step,i)=>{const p=progressAtFrame(f,150,i*18,20);return <div key={step} style={{display:"flex",alignItems:"center",gap:24,opacity:.35+p*.65,transform:`translateX(${(1-p)*36}px) scale(${.97+.03*p})`}}>
 <div style={{width:76,height:76,borderRadius:24,display:"grid",placeItems:"center",background:p>=1?accent:C.panel,border:`2px solid ${accent}`,color:p>=1?C.ink:C.white,fontSize:32,fontWeight:900}}>{i+1}</div>
 <div style={{...label,flex:1,padding:"24px 30px",borderRadius:20,background:"linear-gradient(110deg,#12304A,#0A1A2B)",border:`1px solid ${accent}66`,fontSize:34,fontWeight:800}}>{step}</div></div>})}
 </div></Surface>;
};
export const ComparisonVisual:React.FC<{before:string;after:string;beforeValue?:number;afterValue?:number;unit?:string}>=({before,after,beforeValue=35,afterValue=82,unit="%"})=>{
 const f=useCurrentFrame(),p=progressAtFrame(f,100,8,32);
 return <Surface><div style={{width:900,display:"grid",gridTemplateColumns:"1fr 1fr",gap:22,direction:"rtl"}}>
 {[{name:before,value:beforeValue,color:C.amber},{name:after,value:afterValue,color:C.green}].map(v=>{const h=normalizedBarHeight(v.value,100)*p;return <div key={v.name} style={{height:620,padding:28,borderRadius:28,background:"linear-gradient(155deg,#132B40,#081725)",border:`1px solid ${v.color}88`,display:"flex",flexDirection:"column",justifyContent:"space-between",alignItems:"center"}}>
 <div style={{...label,fontSize:30,fontWeight:800}}>{v.name}</div><div style={{height:330,width:110,background:"#FFFFFF12",borderRadius:18,display:"flex",alignItems:"end",overflow:"hidden"}}><div style={{width:"100%",height:`${h*100}%`,background:`linear-gradient(0deg,${v.color},${v.color}55)`,borderRadius:18,boxShadow:`0 0 35px ${v.color}66`}}/></div><div style={{...label,fontSize:48,fontWeight:900,color:v.color}}>{Math.round(v.value*p)}{unit}</div>
 </div>})}</div></Surface>;
};
export const MetricsVisual:React.FC<{items:readonly {label:string;value:number}[];unit?:string;accent?:string}>=({items,unit="",accent=C.blue})=>{
 const f=useCurrentFrame(),max=Math.max(1,...items.map(x=>x.value));
 return <Surface><div style={{width:900,display:"flex",flexDirection:"column",gap:30}}>
 {items.map((item,i)=>{const p=progressAtFrame(f,120,i*10,34),w=normalizedBarHeight(item.value,max)*p;return <div key={item.label} style={{display:"grid",gridTemplateColumns:"190px 1fr 100px",gap:16,alignItems:"center",direction:"rtl"}}>
 <div style={{...label,fontSize:25,fontWeight:700}}>{item.label}</div><div style={{height:28,borderRadius:30,background:"#FFFFFF15",overflow:"hidden"}}><div style={{width:`${w*100}%`,height:"100%",borderRadius:30,background:`linear-gradient(90deg,${accent},#8AF5FF)`,boxShadow:`0 0 22px ${accent}66`}}/></div><div style={{...label,fontSize:26,fontWeight:900,textAlign:"left"}}>{Math.round(item.value*p)}{unit}</div>
 </div>})}</div></Surface>;
};
export const DeviceVisual:React.FC<{name?:string;screenTitle?:string;rows?:readonly string[];accent?:string}>=({name="DEVICE",screenTitle="واجهة التطبيق",rows=["الاتصال آمن","البيانات مشفرة","الخادم متصل"],accent=C.cyan})=>{
 const f=useCurrentFrame(),p=progressAtFrame(f,90,0,30),turn=Math.sin(f/75)*5;
 return <Surface><div style={{perspective:1300,transform:`translateY(${(1-p)*80}px) rotateY(${-turn}deg) rotateX(3deg)`,filter:"drop-shadow(0 50px 65px #000B)"}}>
 <div style={{width:470,height:930,padding:15,borderRadius:66,background:"linear-gradient(145deg,#D9E7F5,#344A62 30%,#0A1421 72%,#B8CDE1)",boxShadow:`0 0 65px ${accent}33`}}>
 <div style={{height:"100%",borderRadius:52,background:"linear-gradient(180deg,#102A42,#050D18)",padding:"70px 30px 35px",boxSizing:"border-box",position:"relative",overflow:"hidden",...label}}>
 <div style={{position:"absolute",top:18,left:"38%",width:"24%",height:24,borderRadius:20,background:"#02060B"}}/><div style={{fontSize:20,textAlign:"center",letterSpacing:4,color:accent}}>{name}</div><div style={{fontSize:34,fontWeight:900,textAlign:"center",margin:"52px 0 34px"}}>{screenTitle}</div>
 {rows.map((r,i)=><div key={r} style={{padding:22,marginBottom:16,borderRadius:18,background:"#FFFFFF0D",border:`1px solid ${accent}44`,fontSize:24,opacity:progressAtFrame(f,90,i*9,18)}}><span style={{color:accent,marginLeft:12}}>●</span>{r}</div>)}
 <div style={{position:"absolute",bottom:15,left:"35%",width:"30%",height:5,borderRadius:8,background:"#FFFFFF88"}}/></div></div></div></Surface>;
};
