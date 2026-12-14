import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from "remotion";
import {ComparisonVisual,DataFlowVisual,DeviceVisual,ProcessVisual} from "./kit/SceneVisuals";

const ink="#030811",white="#F4F8FF",cyan="#45E5F5",green="#65E0B0",amber="#FFC36D";
const rtl:React.CSSProperties={fontFamily:"Cairo,Arial,sans-serif",direction:"rtl",color:white,textAlign:"center",textShadow:"0 4px 18px #000"};
const Fade:React.FC<{children:React.ReactNode;delay?:number}>=({children,delay=0})=>{
 const f=useCurrentFrame(),o=interpolate(f,[delay,delay+18],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <div style={{opacity:o,transform:`translateY(${(1-o)*24}px)`}}>{children}</div>;
};
const Header:React.FC<{tag:string;title:string;detail:string}>=({tag,title,detail})=><AbsoluteFill style={{pointerEvents:"none",justifyContent:"flex-start",alignItems:"center",padding:"118px 72px 0",boxSizing:"border-box"}}>
 <div style={{fontFamily:"Arial,sans-serif",fontSize:18,letterSpacing:5,color:cyan,fontWeight:800}}>ABU MOHAMMED TECH / {tag}</div>
 <Fade><div style={{...rtl,fontSize:54,fontWeight:900,marginTop:34,lineHeight:1.35}}>{title}</div></Fade>
 <Fade delay={8}><div style={{...rtl,fontSize:28,color:"#B8C9D9",marginTop:22,lineHeight:1.7,maxWidth:880}}>{detail}</div></Fade>
 </AbsoluteFill>;
const KeyPair:React.FC=()=>{const f=useCurrentFrame(),p=interpolate(f,[8,55],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});return <AbsoluteFill style={{justifyContent:"center",alignItems:"center",paddingTop:220,boxSizing:"border-box"}}>
 <div style={{display:"flex",gap:28,direction:"rtl",alignItems:"center"}}>
  <div style={{width:390,padding:"38px 24px",borderRadius:30,background:"linear-gradient(145deg,#123B50,#081727)",border:`2px solid ${green}`,boxShadow:"0 20px 65px #0008",textAlign:"center",transform:`translateY(${(1-p)*55}px)`}}>
   <div style={{fontSize:70,color:green}}>◆</div><div style={{...rtl,fontSize:34,fontWeight:900}}>المفتاح الخاص</div><div style={{...rtl,fontSize:23,color:"#B9CAD8",marginTop:18}}>يبقى داخل جهازك</div><div style={{margin:"28px auto 0",width:160,height:12,borderRadius:20,background:green,boxShadow:`0 0 30px ${green}`}}/>
  </div>
  <div style={{fontSize:42,color:cyan,opacity:p}}>⇄</div>
  <div style={{width:390,padding:"38px 24px",borderRadius:30,background:"linear-gradient(145deg,#173B5D,#081727)",border:`2px solid ${cyan}`,boxShadow:"0 20px 65px #0008",textAlign:"center",transform:`translateY(${(1-p)*-55}px)`}}>
   <div style={{fontSize:70,color:cyan}}>◇</div><div style={{...rtl,fontSize:34,fontWeight:900}}>المفتاح العام</div><div style={{...rtl,fontSize:23,color:"#B9CAD8",marginTop:18}}>يُحفظ لدى الخدمة</div><div style={{margin:"28px auto 0",width:160,height:12,borderRadius:20,background:cyan,boxShadow:`0 0 30px ${cyan}`}}/>
  </div>
 </div>
 <div style={{...rtl,fontSize:24,color:"#C7D7E6",marginTop:44}}>زوج مفاتيح مرتبط بحسابك — وليس كلمة مرور مشتركة</div>
 </AbsoluteFill>};
const Signature:React.FC=()=>{const f=useCurrentFrame(),p=interpolate(f,[0,90],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});return <AbsoluteFill style={{justifyContent:"center",alignItems:"center",paddingTop:260,boxSizing:"border-box"}}>
 <div style={{width:760,padding:34,borderRadius:30,background:"#0C2034",border:`1px solid ${cyan}88`,boxShadow:"0 30px 90px #0009"}}>
  <div style={{...rtl,fontSize:28,color:"#B9CAD8"}}>طلب تحقق فريد من الموقع</div>
  <div style={{fontFamily:"monospace",fontSize:25,color:cyan,margin:"24px 0",textAlign:"center",letterSpacing:2}}>CHALLENGE · 8F2A…91C</div>
  <div style={{height:12,borderRadius:20,background:"#FFFFFF18",overflow:"hidden"}}><div style={{height:"100%",width:`${p*100}%`,background:`linear-gradient(90deg,${cyan},${green})`}}/></div>
  <div style={{...rtl,fontSize:26,fontWeight:800,color:green,marginTop:24}}>توقيع رقمي يُثبت امتلاك المفتاح الخاص</div>
 </div>
 </AbsoluteFill>};
const Scene:React.FC<{tag:string;title:string;detail:string;visual:React.ReactNode}>=({tag,title,detail,visual})=><AbsoluteFill style={{background:ink,overflow:"hidden"}}>{visual}<Header tag={tag} title={title} detail={detail}/><div style={{position:"absolute",bottom:74,left:0,right:0,textAlign:"center",fontFamily:"Cairo,Arial,sans-serif",fontSize:20,color:"#8195A9"}}>أبو محمد تك · التقنية ببساطة</div></AbsoluteFill>;
export const PasskeysExplainer:React.FC=()=> <AbsoluteFill style={{background:ink}}>
 <Sequence from={0} durationInFrames={180}><Scene tag="01 / THE PROBLEM" title="كلمة المرور نقطة ضعف" detail="قد تُسرق أو تُعاد استخدامها أو تقع في صفحة تصيّد مزيفة." visual={<ComparisonVisual before="كلمة مرور" after="Passkey" beforeValue={28} afterValue={92} unit=""/>}/></Sequence>
 <Sequence from={180} durationInFrames={180}><Scene tag="02 / KEY PAIR" title="بدلاً منها: مفتاحان" detail="جهازك ينشئ زوج مفاتيح تشفير: خاص لا يغادر جهازك، وعام تحفظه الخدمة." visual={<KeyPair/>}/></Sequence>
 <Sequence from={360} durationInFrames={180}><Scene tag="03 / CHALLENGE" title="الخدمة ترسل تحدياً" detail="عند تسجيل الدخول، يطلب الموقع توقيعاً رقمياً لتحدٍ جديد." visual={<Signature/>}/></Sequence>
 <Sequence from={540} durationInFrames={180}><Scene tag="04 / LOCAL UNLOCK" title="أثبت هويتك على جهازك" detail="بالبصمة أو الوجه أو رمز الجهاز، تسمح لجهازك باستخدام المفتاح الخاص محلياً." visual={<DeviceVisual name="PASSKEY" screenTitle="تأكيد هويتك" rows={["بصمة أو وجه","فتح المفتاح محلياً","توقيع التحدي"]}/>}/></Sequence>
 <Sequence from={720} durationInFrames={180}><Scene tag="05 / VERIFIED" title="لا كلمة مرور تُرسل" detail="الخدمة تتحقق بالمفتاح العام من التوقيع؛ المفتاح الخاص لا يُرسل إليها." visual={<ProcessVisual steps={["توقيع التحدي على جهازك","إرسال التوقيع فقط","التحقق بالمفتاح العام"]}/>}/></Sequence>
 </AbsoluteFill>;
