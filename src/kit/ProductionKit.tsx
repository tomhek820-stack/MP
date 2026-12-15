import React from "react";
import {AbsoluteFill,interpolate,useCurrentFrame} from "remotion";

const C={bg:"#050914",blue:"#278BFF",cyan:"#48E7FF",white:"#F4F8FF",muted:"#91A7C4",glass:"rgba(13,31,55,.72)",line:"rgba(91,190,255,.55)"};
const enter=(f:number,d=18)=>interpolate(f,[0,d],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const base:React.CSSProperties={fontFamily:"Cairo, Arial, sans-serif",color:C.white, direction:"rtl",boxSizing:"border-box"};
export const KitStage:React.FC<{children:React.ReactNode;seed?:number}> = ({children,seed=0})=>{
 const f=useCurrentFrame();
 return <AbsoluteFill style={{...base,background:"radial-gradient(ellipse at 50% 35%,#102A4B 0%,#071426 42%,#030711 100%)",overflow:"hidden"}}>
  <AbsoluteFill style={{opacity:.22,backgroundImage:"linear-gradient(rgba(75,155,225,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(75,155,225,.12) 1px,transparent 1px)",backgroundSize:"84px 84px",transform:"perspective(700px) rotateX(58deg) scale(1.6)",transformOrigin:"50% 100%"}}/>
  {Array.from({length:22},(_,i)=>{const x=(i*137+seed*31)%100,y=(i*71+seed*17)%100;return <div key={i} style={{position:"absolute",left:x+"%",top:((y-f*(.12+i%3*.05)+110)%100)+"%",width:i%5===0?4:2,height:i%5===0?4:2,borderRadius:9,background:i%3===0?C.cyan:"#8DBDFF",opacity:.18+(i%4)*.07,boxShadow:"0 0 12px #39BFFF"}}/>})}
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 50%,transparent 35%,rgba(0,0,0,.42) 100%)"}}/>
  {children}
 </AbsoluteFill>
};
export const KTitle:React.FC<{eyebrow?:string;before:string;highlight:string;after?:string;top?:number}> = ({eyebrow,before,highlight,after="",top=300})=>{
 const f=useCurrentFrame(),p=enter(f,22);
 return <div style={{...base,position:"absolute",top,left:72,right:72,textAlign:"center",opacity:p,transform:`translateY(${(1-p)*35}px)`}}>
  {eyebrow&&<div style={{fontSize:27,color:C.cyan,letterSpacing:2,marginBottom:24,fontWeight:700}}>{eyebrow}</div>}
  <div style={{fontSize:76,fontWeight:900,lineHeight:1.35,textShadow:"0 8px 30px #000"}}>{before}<span style={{color:C.cyan,position:"relative",display:"inline-block",margin:"0 12px"}}>{highlight}<svg viewBox="0 0 300 18" preserveAspectRatio="none" style={{position:"absolute",width:"100%",height:12,bottom:-3,left:0}}><path d="M2 13 Q145 1 298 10" stroke={C.blue} strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="310" strokeDashoffset={310*(1-enter(f-8,26))}/></svg></span>{after}</div>
 </div>
};
export const KCaptions:React.FC<{words:string[];startFrame?:number;framesPerWord?:number}> = ({words,startFrame=0,framesPerWord=12})=>{
 const f=useCurrentFrame()-startFrame,active=Math.min(words.length-1,Math.max(0,Math.floor(f/framesPerWord)));
 return <div style={{...base,position:"absolute",bottom:470,left:70,right:70,textAlign:"center",fontSize:35,fontWeight:800,textShadow:"0 3px 18px #000"}}>
  {words.map((w,i)=><span key={i} style={{color:i===active?C.cyan:"#EAF2FF",opacity:i<=active?1:.36,marginInline:7,transition:"none"}}>{w}</span>)}
 </div>
};
export const KProgress:React.FC<{steps:string[];active:number}> = ({steps,active})=><div style={{position:"absolute",left:90,right:90,bottom:410,display:"flex",gap:8,direction:"rtl"}}>{steps.map((s,i)=><div key={s} style={{flex:1,textAlign:"center"}}><div style={{height:5,borderRadius:8,background:i<=active?C.cyan:"rgba(170,200,230,.2)",boxShadow:i===active?"0 0 14px #27BFFF":"none"}}/><div style={{fontSize:18,color:i<=active?C.white:C.muted,marginTop:12}}>{s}</div></div>)}</div>;
export const KGlass:React.FC<{title:string;detail?:string;icon?:string;width?:number}> = ({title,detail,icon="✦",width=680})=>{
 const f=useCurrentFrame(),p=enter(f,16);
 return <div style={{...base,width,padding:"30px 34px",borderRadius:28,background:"linear-gradient(135deg,rgba(30,68,105,.76),rgba(7,20,39,.78))",border:"1px solid rgba(108,202,255,.48)",boxShadow:"0 24px 70px rgba(0,0,0,.42),inset 0 1px rgba(255,255,255,.13),0 0 34px rgba(25,137,255,.12)",backdropFilter:"blur(18px)",display:"flex",alignItems:"center",gap:24,opacity:p,transform:`translateY(${(1-p)*26}px) scale(${.96+.04*p})`}}>
  <div style={{width:70,height:70,borderRadius:20,display:"grid",placeItems:"center",fontSize:35,color:C.cyan,background:"rgba(38,148,255,.16)",border:"1px solid rgba(85,197,255,.35)"}}>{icon}</div>
  <div><div style={{fontSize:32,fontWeight:900}}>{title}</div>{detail&&<div style={{fontSize:23,color:C.muted,marginTop:8}}>{detail}</div>}</div>
 </div>
};
export const KPhone:React.FC<{app:string;title:string;rows:string[];accent?:string}> = ({app,title,rows,accent=C.cyan})=>{
 const f=useCurrentFrame(),p=enter(f,24);
 return <div style={{width:420,height:790,borderRadius:58,padding:13,background:"linear-gradient(145deg,#D9E5F3,#33465D 28%,#101B2B 70%,#A7C0DA)",boxShadow:"0 35px 100px #0009,0 0 55px #238DFF35",opacity:p,transform:`translateY(${(1-p)*55}px) rotateY(-8deg)`}}>
  <div style={{height:"100%",borderRadius:47,overflow:"hidden",background:"linear-gradient(180deg,#0B1C32,#07101E)",position:"relative",padding:"54px 24px 26px",boxSizing:"border-box",...base}}>
   <div style={{position:"absolute",top:13,left:"38%",width:"24%",height:24,borderRadius:20,background:"#02060B"}}/>
   <div style={{fontSize:18,color:"#A9C4E2",textAlign:"center"}}>{app}</div>
   <div style={{fontSize:31,fontWeight:900,marginTop:38,marginBottom:30,textAlign:"center"}}>{title}</div>
   {rows.map((r,i)=><div key={i} style={{padding:"18px 15px",borderRadius:17,marginBottom:13,background:"rgba(43,86,132,.25)",border:"1px solid rgba(106,180,240,.22)",fontSize:20,opacity:enter(f-i*5,14),transform:`translateX(${(1-enter(f-i*5,14))*30}px)`}}><span style={{color:accent,marginLeft:9}}>●</span>{r}</div>)}
   <div style={{position:"absolute",bottom:12,left:"35%",width:"30%",height:5,borderRadius:5,background:"#EAF4FF88"}}/>
  </div>
 </div>
};
export const KConnector:React.FC<{x1:number;y1:number;x2:number;y2:number}> = ({x1,y1,x2,y2})=>{
 const f=useCurrentFrame(),len=Math.hypot(x2-x1,y2-y1);
 return <svg viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,width:"100%",height:"100%",overflow:"visible"}}><path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={C.cyan} strokeWidth="3" fill="none" strokeDasharray={len} strokeDashoffset={len*(1-enter(f,28))} style={{filter:"drop-shadow(0 0 8px #32BFFF)"}}/><circle cx={x2} cy={y2} r="7" fill={C.cyan} opacity={enter(f-18,10)}/></svg>
};
export const KFocus:React.FC<{left:number;top:number;width:number;height:number}> = ({left,top,width,height})=>{
 const f=useCurrentFrame(),s=enter(f,15);
 return <div style={{position:"absolute",left,top,width,height,opacity:s,transform:`scale(${.96+.04*s})`,background:"rgba(55,176,255,.035)"}}>{[[0,0],[1,0],[0,1],[1,1]].map(([x,y],i)=><i key={i} style={{position:"absolute",left:x?"auto":0,right:x?0:"auto",top:y?"auto":0,bottom:y?0:"auto",width:38,height:38,borderColor:C.cyan,borderStyle:"solid",borderWidth: y?(x?"0 3px 3px 0":"0 0 3px 3px"):(x?"0 3px 0 0":"3px 0 0 3px"),filter:"drop-shadow(0 0 7px #26BFFF)"}}/>)}</div>
};
export const KScan:React.FC = ()=>{const f=useCurrentFrame();return <div style={{position:"absolute",left:90,right:90,top:240+((f*13)%1180),height:3,background:"linear-gradient(90deg,transparent,#53E8FF,white,#53E8FF,transparent)",boxShadow:"0 0 24px #22BFFF",opacity:.75}}/>};
export const KZoom:React.FC<{label:string}> = ({label})=><div style={{...base,position:"absolute",right:70,bottom:550,width:250,height:250,borderRadius:"50%",border:"4px solid "+C.cyan,background:"radial-gradient(circle at 35% 30%,#2D79B7,#09182C 70%)",boxShadow:"0 0 45px #1C9FFF66",display:"grid",placeItems:"center",fontSize:24,fontWeight:800,textAlign:"center"}}>{label}</div>;
export const KBeforeAfter:React.FC<{before:string;after:string}> = ({before,after})=><div style={{display:"flex",gap:18,width:900,...base}}>{[before,after].map((v,i)=><div key={i} style={{flex:1,padding:28,borderRadius:24,background:i?"linear-gradient(145deg,#123D5A,#0A2034)":"rgba(80,93,110,.2)",border:"1px solid "+(i?C.cyan:"rgba(180,200,220,.25)"),fontSize:30,textAlign:"center",fontWeight:800,boxShadow:i?"0 0 28px #1DABFF25":"none"}}><div style={{fontSize:18,color:i?C.cyan:C.muted,marginBottom:16}}>{i?"بعد":"قبل"}</div>{v}</div>)}</div>;
export const KWarning:React.FC<{title:string;detail:string}> = ({title,detail})=><div style={{...base,padding:30,borderRadius:22,background:"linear-gradient(110deg,rgba(120,58,22,.35),rgba(35,24,23,.86))",border:"1px solid #FFB45B",boxShadow:"0 0 35px #FF9E3025",width:780}}><div style={{fontSize:32,fontWeight:900,color:"#FFC078"}}>!　{title}</div><div style={{fontSize:23,marginTop:10,color:"#F4D9BD"}}>{detail}</div></div>;
export const KEnding:React.FC<{title:string;subtitle:string}> = ({title,subtitle})=><div style={{...base,textAlign:"center",width:900}}><div style={{fontSize:64,fontWeight:900,textShadow:"0 0 35px #268DFF66"}}>{title}</div><div style={{fontSize:28,color:C.cyan,marginTop:22}}>{subtitle}</div><div style={{height:3,width:180,margin:"30px auto",background:"linear-gradient(90deg,transparent,#3FDFFF,transparent)"}}/></div>;

export const KTransition:React.FC<{mode?:"fade"|"wipe";color?:string;duration?:number}> = ({mode="wipe",color=C.cyan,duration=18})=>{
 const f=useCurrentFrame(),p=interpolate(f,[0,duration],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <AbsoluteFill style={{pointerEvents:"none",overflow:"hidden",opacity:mode==="fade"?1:1}}>
  {mode==="fade"
   ? <AbsoluteFill style={{background:"#030711",opacity:1-p}}/>
   : <div style={{position:"absolute",inset:0,background:`linear-gradient(110deg,transparent 0%,${color} 48%,transparent 54%)`,transform:`translateX(${(1-p)*120}%)`,opacity:.72,filter:"blur(8px)"}}/>}
 </AbsoluteFill>;
};
