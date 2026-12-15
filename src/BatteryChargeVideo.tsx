import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from "remotion";
import {KitStage,KTitle,KCaptions,KProgress,KEnding,KGlass,KScan} from "./kit/ProductionKit";
import data from "../projects/battery-charge/scenes.json";

type Scene={id:string;start:number;duration:number;title:string;message:string;visual:string};
const scenes=data.scenes as Scene[];
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const p=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const cyan="#48E7FF",blue="#278BFF",amber="#FFC078",white="#F4F8FF";
const base:React.CSSProperties={fontFamily:"Cairo,Arial,sans-serif",direction:"rtl",color:white,boxSizing:"border-box"};
const words=(s:string)=>s.split(" ");

const Battery:React.FC<{frame:number;level:number;glow?:string}> = ({frame,level,glow=cyan})=>{
 const pulse=1+Math.sin(frame*.12)*.012;
 return <div style={{width:430,height:760,position:"relative",transform:"perspective(1000px) rotateY(-9deg) scale("+pulse+")",filter:"drop-shadow(0 35px 55px #0009)"}}>
  <div style={{position:"absolute",top:-24,left:158,width:114,height:36,borderRadius:"13px 13px 0 0",background:"linear-gradient(90deg,#8298AF,#E4EFFA,#53677E)",border:"2px solid #A8C3DC"}}/>
  <div style={{position:"absolute",inset:0,borderRadius:54,padding:16,background:"linear-gradient(135deg,#E8F4FF 0%,#526B83 16%,#101E30 43%,#879CB2 68%,#1A2B3E 100%)",boxShadow:"inset 0 0 0 2px #D9EEFF88,0 0 50px "+glow+"22"}}>
   <div style={{height:"100%",borderRadius:40,background:"linear-gradient(145deg,#0A1C31,#030A14)",padding:24,position:"relative",overflow:"hidden",border:"2px solid #8CA8C4"}}>
    <div style={{position:"absolute",inset:18,borderRadius:28,border:"1px solid #7CCFFF33"}}/>
    <div style={{position:"absolute",left:24,right:24,bottom:24,height:Math.max(10,level*5.8),borderRadius:18,background:"linear-gradient(0deg,#0873D5,#20D9F0 55%,#B8FAFF)",boxShadow:"0 0 35px "+glow+"88",transition:"none"}}/>
    <div style={{position:"absolute",left:0,right:0,top:45,textAlign:"center",fontSize:30,fontWeight:900,color:cyan}}>{Math.round(level)}%</div>
    {Array.from({length:9},(_,i)=><div key={i} style={{position:"absolute",left:45+(i*37+frame*2)%300,top:180+(i*61)%390,width:7,height:7,borderRadius:"50%",background:i%2?cyan:"#B8F7FF",opacity:.25+((frame+i*8)%30)/45,boxShadow:"0 0 13px "+cyan}}/>)}
   </div>
  </div>
 </div>
};
const Chip:React.FC<{frame:number}> = ({frame})=><div style={{width:230,height:160,borderRadius:24,background:"linear-gradient(145deg,#D3E2EF,#516B83 22%,#15273B 48%,#091525)",border:"3px solid #9AB4CC",boxShadow:"0 22px 40px #0009,0 0 35px #278BFF44",display:"grid",placeItems:"center",position:"relative",transform:"rotate(-7deg) translateY("+Math.sin(frame*.12)*8+"px)"}}>
 <div style={{position:"absolute",inset:15,border:"1px solid #48E7FF66",borderRadius:13}}/>
 <div style={{textAlign:"center",...base}}><div style={{fontSize:18,color:cyan}}>POWER MANAGEMENT</div><div style={{fontSize:42,fontWeight:900,letterSpacing:3}}>PMIC</div><div style={{fontSize:13,color:"#B5CBE0"}}>CHARGE CONTROL</div></div>
 {Array.from({length:8},(_,i)=><div key={i} style={{position:"absolute",width:17,height:5,background:"#B5C9DB",left:20+i*25,top:-5,borderRadius:3}}/>)}
 </div>;
const Graph:React.FC<{frame:number;cv:boolean}> = ({frame,cv})=>{
 const x=90+Math.min(1,frame/110)*850;
 return <svg viewBox="0 0 900 440" style={{width:900,height:440,overflow:"visible"}}>
  {[0,1,2,3,4].map(i=><g key={i}><path d={"M70 "+(60+i*75)+" H860"} stroke="#6EA9D4" opacity=".17" strokeDasharray="5 9"/><text x="35" y={66+i*75} fill="#9CB8D3" fontSize="18">{100-i*25}</text></g>)}
  <path d="M70 350 H860 M70 55 V350" stroke="#A9C5DE" strokeWidth="3" fill="none"/>
  <path d="M75 330 C240 310 350 260 470 175 S680 90 850 80" stroke={cyan} strokeWidth="8" fill="none" strokeLinecap="round"/>
  <path d={cv?"M75 115 H470 C560 115 620 185 850 300":"M75 115 H850"} stroke={amber} strokeWidth="8" fill="none" strokeLinecap="round"/>
  <path d={"M"+x+" 55 V350"} stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 9" opacity=".6"/>
  <text x="730" y="42" fill={cyan} fontSize="22" fontWeight="bold">الجهد</text><text x="100" y="405" fill={amber} fontSize="22" fontWeight="bold">التيار</text>
  <text x="600" y="430" fill="#A8C4DE" fontSize="18">زمن الشحن ←</text>
 </svg>
};
const Visual:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),level=Math.min(100,18+f*1.05);
 if(scene.id==="hook")return <><Battery frame={f} level={level}/><div style={{position:"absolute",top:1130,left:120,right:120,textAlign:"center",fontSize:28,color:cyan}}>رحلة الطاقة داخل خلية الليثيوم</div></>;
 if(scene.id==="controller")return <><div style={{position:"absolute",top:560,left:120,right:120,display:"flex",alignItems:"center",justifyContent:"space-around"}}><div style={{...base,textAlign:"center"}}><div style={{fontSize:22,color:cyan}}>منفذ الشحن</div><div style={{fontSize:76}}>▰</div></div><div style={{width:90,height:4,background:cyan,boxShadow:"0 0 18px "+cyan}}/><Chip frame={f}/><div style={{width:90,height:4,background:cyan}}/><Battery frame={f} level={58}/></div><div style={{position:"absolute",top:1110,left:100,right:100,display:"flex",justifyContent:"center"}}><KGlass title="قياس الجهد والتيار والحرارة" detail="متحكم الشحن يضبط الطاقة باستمرار" icon="⌁" width={820}/></div></>;
 if(scene.id==="constant-current")return <><Battery frame={f} level={Math.min(82,28+f*.9)}/><div style={{position:"absolute",top:1130,left:120,right:120}}><KGlass title="تيار مضبوط وثابت" detail="ترتفع فولتية الخلية تدريجياً" icon="↗" width={840}/></div></>;
 if(scene.id==="constant-voltage")return <><div style={{position:"absolute",top:550,left:90,right:90,background:"linear-gradient(145deg,#102D49,#071321)",border:"1px solid #48E7FF66",borderRadius:28,padding:30}}><Graph frame={f} cv={true}/></div><div style={{position:"absolute",top:1070,left:130,right:130,display:"flex",justifyContent:"center"}}><KGlass title="الجهد يستقر" detail="والتيار يتناقص تدريجياً حتى اكتمال الشحن" icon="⌁" width={820}/></div></>;
 if(scene.id==="thermal")return <><div style={{position:"absolute",top:600,left:150,right:150,display:"flex",alignItems:"center",justifyContent:"space-around"}}><Battery frame={f} level={90} glow={amber}/><div style={{fontSize:110,color:amber,filter:"drop-shadow(0 0 25px #FF9C36)"}}>♨</div><Chip frame={f}/></div><div style={{position:"absolute",top:1130,left:130,right:130}}><KGlass title="حرارة أعلى؟ تيار أقل" detail="قد يخفض النظام سرعة الشحن لحماية الخلية" icon="⌁" width={820}/></div></>;
 return <><div style={{position:"absolute",top:560,left:320}}><Battery frame={f} level={Math.min(100,86+f*.9)}/></div><div style={{position:"absolute",top:1320,left:100,right:100,display:"flex",justifyContent:"center"}}><KEnding title="أبو محمد تك" subtitle="تقنية تفهمها، لا تحفظها فقط"/></div></>;
};
const SceneView:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),fade=interpolate(f,[0,8,scene.duration*30-8,scene.duration*30],[0,1,1,0],clamp);
 return <AbsoluteFill style={{opacity:fade}}><KitStage seed={scene.start+7}><KTitle eyebrow="مختبر البطارية" before={scene.title} highlight={scene.id==="hook"?"الشحن":scene.id==="controller"?"يراقب":scene.id==="constant-current"?"تيار ثابت":scene.id==="constant-voltage"?"جهد ثابت":scene.id==="thermal"?"الحرارة":"الامتلاء"} top={150}/><Visual scene={scene}/><KCaptions words={words(scene.message)} framesPerWord={Math.max(7,Math.floor(scene.duration*30/words(scene.message).length))}/>{scene.id!=="close"&&<KProgress steps={["مراقبة","تيار ثابت","جهد ثابت"]} active={scene.id==="constant-current"?1:scene.id==="constant-voltage"?2:0}/>}<KScan/></KitStage></AbsoluteFill>;
};
export const BatteryChargeVideo:React.FC=()=> <AbsoluteFill>{scenes.map(scene=><Sequence key={scene.id} from={scene.start*30} durationInFrames={scene.duration*30}><SceneView scene={scene}/></Sequence>)}</AbsoluteFill>;
