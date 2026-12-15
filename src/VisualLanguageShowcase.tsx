import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from "remotion";
import {DataFlowVisual,ProcessVisual,ComparisonVisual,MetricsVisual,DeviceVisual} from "./kit/SceneVisuals";
const titles=["مسار البيانات","مراحل العملية","مقارنة الحالات","قراءة الأرقام","الجهاز في الواجهة"];
const Subtitle:React.FC<{index:number}> = ({index})=>{
 const f=useCurrentFrame(),opacity=interpolate(f,[0,14],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <div style={{position:"absolute",top:155,left:80,right:220,textAlign:"center",fontFamily:"Cairo,Arial,sans-serif",fontSize:48,fontWeight:900,color:"#F4F8FF",direction:"rtl",opacity,textShadow:"0 5px 24px #000"}}>{titles[index]}</div>;
};
const Shot:React.FC<{index:number;children:React.ReactNode}>=({index,children})=><AbsoluteFill>{children}<Subtitle index={index}/><div style={{position:"absolute",top:92,left:80,fontFamily:"Arial,sans-serif",fontSize:16,letterSpacing:4,color:"#45E5F5"}}>MP / VISUAL LANGUAGE · {String(index+1).padStart(2,"0")}</div></AbsoluteFill>;
export const VisualLanguageShowcase:React.FC=()=> <AbsoluteFill style={{background:"#030811"}}>
 <Sequence from={0} durationInFrames={90}><Shot index={0}><DataFlowVisual source="الهاتف" destination="الخادم"/></Shot></Sequence>
 <Sequence from={90} durationInFrames={90}><Shot index={1}><ProcessVisual steps={["إدخال البيانات","معالجة الطلب","إرجاع النتيجة"]}/></Shot></Sequence>
 <Sequence from={180} durationInFrames={90}><Shot index={2}><ComparisonVisual before="قبل" after="بعد" beforeValue={28} afterValue={86}/></Shot></Sequence>
 <Sequence from={270} durationInFrames={90}><Shot index={3}><MetricsVisual items={[{label:"السرعة",value:86},{label:"الدقة",value:72},{label:"الكفاءة",value:94}]} unit="%"/></Shot></Sequence>
 <Sequence from={360} durationInFrames={90}><Shot index={4}><DeviceVisual name="TECH DEVICE" screenTitle="لوحة التحكم"/></Shot></Sequence>
 </AbsoluteFill>;
