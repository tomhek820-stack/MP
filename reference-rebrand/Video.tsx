import React from "react";
import {AbsoluteFill,interpolate,useCurrentFrame} from "remotion";

const W=1080,H=1920,BLUE="#45C8FF",YELLOW="#FFD21F",WHITE="#F5F8FF",MUTED="#9AB7DA";
const sections=[
 {id:"role",n:"01",ar:"الدور",en:"ROLE",q:"من تريد أن يكون؟",detail:"حدد شخصية النموذج وخبرته",tag:"خبير تسويق رقمي",icon:"person"},
 {id:"context",n:"02",ar:"السياق",en:"CONTEXT",q:"ما المعلومات التي يحتاجها؟",detail:"أعطه الخلفية والجمهور والهدف",tag:"مشروع مقهى مزاج",icon:"context"},
 {id:"task",n:"03",ar:"المهمة",en:"TASK",q:"ما المطلوب تحديداً؟",detail:"استخدم فعلاً واضحاً ونتيجة قابلة للفهم",tag:"اكتب خطة إطلاق",icon:"target"},
 {id:"constraints",n:"04",ar:"القيود",en:"CONSTRAINTS",q:"ما الحدود التي يجب الالتزام بها؟",detail:"الطول، النبرة، اللغة، وما يجب تجنبه",tag:"150 كلمة · نبرة ودودة",icon:"sliders"},
 {id:"examples",n:"05",ar:"الأمثلة",en:"EXAMPLES",q:"كيف يبدو الناتج الذي تريده؟",detail:"أرفق نموذجاً قصيراً يوضح الأسلوب",tag:"مثال قبل / بعد",icon:"grid"},
 {id:"format",n:"06",ar:"شكل المخرجات",en:"OUTPUT FORMAT",q:"كيف تريد ترتيب الإجابة؟",detail:"حدد العناوين والنقاط والخطوات",tag:"عنوان · نقاط · خطوات",icon:"check"}
];
const segments=[
 {id:"intro",start:0,end:240,title:"الأسرار الستة لكتابة برومبت احترافي"},
 ...sections.map((s,i)=>({id:s.id,start:240+i*555,end:240+(i+1)*555,title:s.ar})),
 {id:"outro",start:3570,end:3981,title:"برومبت واحد لمهام بلا حدود"}
];
const ease=(f:number,d=22)=>interpolate(f,[0,d],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const base:React.CSSProperties={fontFamily:"'Noto Sans Arabic','DejaVu Sans',sans-serif",direction:"rtl",color:WHITE,boxSizing:"border-box"};
const Icon:React.FC<{kind:string;size?:number;color?:string}> = ({kind,size=72,color=BLUE})=>{
 const common={fill:"none",stroke:color,strokeWidth:5,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
 {kind==="person"?<><circle cx="50" cy="28" r="17" fill={color} opacity=".95"/><path d="M20 88c2-23 13-35 30-35s28 12 30 35" fill={color} opacity=".85"/></>:
 kind==="target"?<><circle cx="44" cy="56" r="31" {...common}/><circle cx="44" cy="56" r="17" {...common}/><circle cx="44" cy="56" r="5" fill={YELLOW}/><path d="M48 52 83 17m-18 0h18v18" {...common}/></>:
 kind==="sliders"?<><path d="M18 27h64M18 50h64M18 73h64" {...common}/><circle cx="38" cy="27" r="9" fill={YELLOW}/><circle cx="65" cy="50" r="9" fill={YELLOW}/><circle cx="29" cy="73" r="9" fill={YELLOW}/></>:
 kind==="grid"?<><rect x="15" y="15" width="28" height="28" rx="7" fill={BLUE}/><rect x="57" y="15" width="28" height="28" rx="7" fill={YELLOW}/><rect x="15" y="57" width="28" height="28" rx="7" fill={YELLOW}/><rect x="57" y="57" width="28" height="28" rx="7" fill={BLUE}/></>:
 kind==="check"?<><rect x="17" y="13" width="66" height="75" rx="12" {...common}/><path d="m31 48 13 13 27-29" {...common}/></>:
 <><circle cx="50" cy="50" r="34" {...common}/><circle cx="50" cy="50" r="7" fill={YELLOW}/><path d="M50 16v17M84 50H67M50 84V67M16 50h17" {...common}/></>}
 </svg>
};
const Pill:React.FC<{children:React.ReactNode;yellow?:boolean}> = ({children,yellow=false})=><div style={{...base,display:"inline-flex",alignItems:"center",padding:"12px 24px",borderRadius:30,background:yellow?YELLOW:"rgba(5,24,58,.82)",color:yellow?"#07152D":WHITE,border:yellow?"1px solid #FFE66A":"1px solid rgba(100,174,255,.28)",fontWeight:900,fontSize:25,boxShadow:"0 8px 24px #0004"}}>{children}</div>;
const Card:React.FC<{children:React.ReactNode;style?:React.CSSProperties;active?:boolean}> = ({children,style={},active=true})=><div style={{...base,borderRadius:28,border:active?"1.5px solid rgba(107,187,255,.5)":"1px solid rgba(95,147,208,.25)",background:"linear-gradient(145deg,rgba(25,76,139,.68),rgba(7,31,75,.84))",boxShadow:"0 20px 55px #0005,inset 0 1px #ffffff12",...style}}>{children}</div>;
const Header:React.FC<{progress:number;section?:string}> = ({progress,section="هندسة البرومبت · الحلقة 02"})=><>
 <div style={{position:"absolute",top:150,left:120,right:120,height:5,background:"rgba(125,171,221,.22)",borderRadius:9,overflow:"hidden"}}><div style={{height:"100%",width:(progress*100)+"%",background:YELLOW,boxShadow:"0 0 18px #FFD21F",transformOrigin:"right"}}/></div>
 <div style={{position:"absolute",top:184,right:120}}><Pill yellow>{section}</Pill></div>
 <div style={{position:"absolute",top:188,left:120}}><Pill>{Math.min(6,Math.max(0,Math.ceil(progress*6)))}/6</Pill></div>
 </>;
const Footer:React.FC=()=> <div style={{position:"absolute",bottom:120,left:0,right:0,display:"flex",justifyContent:"center"}}><div style={{...base,padding:"10px 28px",borderRadius:24,background:"rgba(4,18,46,.82)",border:"1px solid rgba(95,162,240,.35)",fontSize:25,fontWeight:900,color:WHITE}}><span style={{color:BLUE}}>أبو محمد تك</span><span style={{color:YELLOW}}>　|　</span>تقنية وذكاء اصطناعي</div></div>;
const Caption:React.FC<{text:string;accent?:string}> = ({text,accent=YELLOW})=><div style={{...base,position:"absolute",bottom:250,left:120,right:120,textAlign:"center",padding:"18px 28px",borderRadius:22,background:"rgba(4,18,45,.82)",fontSize:34,fontWeight:900,boxShadow:"0 12px 30px #0004"}}>{text}</div>;
const Background:React.FC<{frame:number}> = ({frame})=><>
 <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#12478D 0%,#082B61 45%,#041735 100%)"}}/>
 <AbsoluteFill style={{opacity:.13,backgroundImage:"linear-gradient(rgba(106,170,255,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(106,170,255,.17) 1px,transparent 1px)",backgroundSize:"78px 78px",transform:"perspective(900px) rotateX(56deg) scale(1.7)",transformOrigin:"50% 100%"}}/>
 {Array.from({length:24},(_,i)=><div key={i} style={{position:"absolute",left:((i*137)%100)+"%",top:((i*71-frame*(.08+i%3*.035)+120)%100)+"%",width:i%5===0?5:3,height:i%5===0?5:3,borderRadius:9,background:i%3===0?YELLOW:BLUE,opacity:.18+(i%4)*.06,boxShadow:"0 0 14px #45C8FF"}}/>)}
 <AbsoluteFill style={{background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,5,18,.35) 100%)"}}/>
 </>;
const Intro:React.FC<{f:number}> = ({f})=>{
 const p=ease(f,30),num=ease(f-12,32);
 return <AbsoluteFill style={{...base,opacity:p}}>
  <div style={{position:"absolute",top:470,left:0,right:0,textAlign:"center",fontSize:430,fontWeight:1000,lineHeight:1,color:YELLOW,textShadow:"0 24px 0 #8B6800,0 32px 65px #0008",transform:`translateY(${(1-num)*80}px) scale(${.85+.15*num})`}}>6</div>
  {sections.map((s,i)=>{const a=i*Math.PI/3-Math.PI/2;const x=540+Math.cos(a)*330,y=850+Math.sin(a)*330;const q=ease(f-22-i*5,18);return <Card key={s.id} style={{position:"absolute",left:x-78,top:y-78,width:156,height:156,display:"grid",placeItems:"center",opacity:q,transform:`scale(${.72+.28*q})`,borderColor:i===0?"#FFE34A":"rgba(107,187,255,.5)"}}><div style={{position:"absolute",top:9,left:14,color:YELLOW,fontSize:22,fontWeight:900}}>{s.n}</div><Icon kind={s.icon} size={72}/></Card>})}
  <div style={{position:"absolute",top:1160,left:90,right:90,textAlign:"center",fontSize:76,fontWeight:1000,lineHeight:1.4}}><span style={{color:YELLOW}}>الأسرار</span> الستة<br/><span style={{color:BLUE}}>لكتابة برومبت احترافي</span></div>
  <div style={{position:"absolute",top:1445,left:0,right:0,textAlign:"center"}}><Pill yellow>مع الذكاء الاصطناعي</Pill></div>
 </AbsoluteFill>
};
const Detail:React.FC<{f:number;idx:number}> = ({f,idx})=>{
 const s=sections[idx],p=ease(f,24),q=ease(f-18,22),r=ease(f-40,22);
 return <AbsoluteFill style={{...base,opacity:p}}>
  <div style={{position:"absolute",top:360,left:100,right:100,textAlign:"center"}}>
   <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:18}}>
    <div style={{fontSize:84,fontWeight:1000}}>{s.ar}</div><div style={{width:104,height:104,borderRadius:24,background:YELLOW,color:"#071A38",display:"grid",placeItems:"center",fontSize:48,fontWeight:1000,boxShadow:"0 10px 30px #0005"}}>{s.n}</div>
   </div>
   <div style={{fontSize:23,letterSpacing:8,color:BLUE,fontWeight:900,marginTop:4}}>{s.en}</div>
   <div style={{fontSize:39,fontWeight:900,marginTop:34}}>{s.q}</div>
  </div>
  <Card style={{position:"absolute",top:760,left:135,right:135,minHeight:330,padding:34,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:22,opacity:q,transform:`translateY(${(1-q)*55}px)`}}>
   <div style={{width:112,height:112,borderRadius:28,display:"grid",placeItems:"center",background:"rgba(58,153,255,.18)",border:"1px solid rgba(90,190,255,.45)"}}><Icon kind={s.icon} size={76}/></div>
   <Pill yellow>{s.tag}</Pill>
   <div style={{fontSize:31,fontWeight:800,textAlign:"center",color:"#DCEBFF"}}>{s.detail}</div>
  </Card>
  <div style={{position:"absolute",top:1160,left:110,right:110,display:"flex",justifyContent:"space-between",gap:10,opacity:r}}>
   {sections.map((v,i)=><div key={v.id} style={{flex:1,height:118,borderRadius:18,border:"1px solid "+(i<=idx?YELLOW:"rgba(108,166,226,.25)"),background:i===idx?"rgba(255,210,31,.17)":"rgba(4,20,48,.58)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:7,boxShadow:i===idx?"0 0 25px #FFD21F25":"none"}}><div style={{color:i<=idx?YELLOW:"#5B79A1",fontSize:25,fontWeight:1000}}>{v.n}</div><div style={{fontSize:18,color:i<=idx?WHITE:"#6E8CB5",fontWeight:800}}>{v.ar}</div></div>)}
  </div>
  <Caption text={s.detail}/>
 </AbsoluteFill>
};
const Outro:React.FC<{f:number}> = ({f})=>{
 const p=ease(f,28);
 return <AbsoluteFill style={{...base,opacity:p}}>
  <div style={{position:"absolute",top:430,left:100,right:100,textAlign:"center",fontSize:78,fontWeight:1000,lineHeight:1.45}}><span style={{color:YELLOW}}>برومبت واحد</span><br/>لمهام بلا حدود</div>
  <Card style={{position:"absolute",top:760,left:130,right:130,padding:34,display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
   {sections.map((s,i)=><div key={s.id} style={{height:150,borderRadius:22,background:"rgba(49,126,204,.18)",border:"1px solid rgba(111,185,255,.38)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,opacity:ease(f-12-i*4,18)}}><Icon kind={s.icon} size={52}/><div style={{fontSize:22,fontWeight:900}}>{s.ar}</div></div>)}
  </Card>
  <div style={{position:"absolute",top:1350,left:0,right:0,textAlign:"center"}}><Pill yellow>أبو محمد تك</Pill></div>
  <div style={{position:"absolute",top:1450,left:0,right:0,textAlign:"center",fontSize:30,fontWeight:800,color:BLUE}}>احفظ الفيديو وشاركه مع صديقك</div>
 </AbsoluteFill>
};
export const ReferenceRebrandVideo:React.FC=()=>{
 const frame=useCurrentFrame();
 const active=segments.findIndex((s,i)=>frame>=s.start&&(frame<s.end||(i===segments.length-1&&frame<=s.end)));
 const scene=segments[Math.max(0,active)];
 const local=frame-scene.start;
 const progress=interpolate(frame,[0,3980],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const idx=sections.findIndex(s=>s.id===scene.id);
 return <AbsoluteFill style={{backgroundColor:"#041735",overflow:"hidden"}}>
  <Background frame={frame}/>
  <Header progress={progress}/>
  {scene.id==="intro"?<Intro f={local}/>:scene.id==="outro"?<Outro f={local}/>:<Detail f={local} idx={Math.max(0,idx)}/>}
  <Footer/>
 </AbsoluteFill>;
};
