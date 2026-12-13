import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from "remotion";
import {KitStage,KTitle, KCaptions,KProgress,KGlass,KPhone,KConnector,KFocus,KScan,KZoom,KBeforeAfter,KWarning,KEnding} from "./kit/ProductionKit";
import sceneData from "../projects/kit-proof/scenes.json";

type Scene = {id:string;start:number;duration:number;kind:string;title:string;highlight:string;caption:string[];event:string};
const scenes = sceneData.scenes as Scene[];
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const Copy:React.FC<{children:React.ReactNode;top?:number}> = ({children,top=980}) => <div dir="rtl" style={{position:"absolute",top,left:70,right:70,textAlign:"center",fontFamily:"Cairo,Arial,sans-serif",color:"#F4F8FF",fontSize:30,fontWeight:800,textShadow:"0 4px 20px #000"}}>{children}</div>;
const Device:React.FC<{name:string;title:string;detail:string;delay:number}> = ({name,title,detail,delay}) => {
 const f=useCurrentFrame(),p=interpolate(f,[delay,delay+16],[0,1],clamp);
 return <div style={{position:"absolute",top:520,left:80,right:80,display:"flex",justifyContent:"center",opacity:p,transform:`translateY(${(1-p)*55}px) scale(${.94+.06*p})`}}>
  <div style={{width:250,height:430,borderRadius:36,padding:10,background:"linear-gradient(145deg,#DDEBFA,#263A50)",boxShadow:"0 24px 70px #0009"}}>
   <div dir="rtl" style={{height:"100%",borderRadius:28,background:"linear-gradient(160deg,#102A44,#06101D)",padding:22,boxSizing:"border-box",fontFamily:"Cairo,Arial,sans-serif",color:"#F4F8FF"}}>
    <div style={{textAlign:"center",fontSize:17,color:"#48E7FF"}}>{name}</div>
    <div style={{fontSize:24,fontWeight:900,marginTop:36,textAlign:"center"}}>{title}</div>
    <div style={{marginTop:28,padding:15,borderRadius:14,background:"rgba(56,145,205,.2)",border:"1px solid #48E7FF55",fontSize:18}}>{detail}</div>
    <div style={{marginTop:18,height:6,borderRadius:6,background:"#48E7FF",width:"68%"}}/>
   </div>
  </div>
 </div>;
};
const SyncScene:React.FC<{scene:Scene}> = ({scene}) => {
 const f=useCurrentFrame(),p=interpolate(f,[8,58],[0,1],clamp);
 return <KitStage seed={2}>
  <KTitle eyebrow="المزامنة السحابية" before={scene.title} highlight={scene.highlight} top={190}/>
  <div style={{position:"absolute",top:560,left:0,right:0,display:"flex",justifyContent:"space-evenly",alignItems:"center"}}>
   <Device name="هاتف" title="مشروع.doc" detail={f>34?"الإصدار 02":"الإصدار 01"} delay={0}/>
   <Device name="حاسوب" title="مشروع.doc" detail={f>34?"الإصدار 02":"الإصدار 01"} delay={9}/>
   <Device name="جهاز لوحي" title="مشروع.doc" detail={f>34?"الإصدار 02":"الإصدار 01"} delay={18}/>
  </div>
  <KConnector x1={250} y1={1120} x2={540} y2={1320}/>
  <div style={{position:"absolute",top:1260,left:0,right:0,display:"flex",justifyContent:"center"}}><KGlass title="سحابة المزامنة" detail="تنقل التغييرات إلى الأجهزة المرتبطة" icon="☁" width={760}/></div>
  <div style={{position:"absolute",top:1370,left:100,right:100,height:8,borderRadius:9,background:"#17314A",overflow:"hidden"}}><div style={{height:"100%",width:`${p*100}%`,background:"linear-gradient(90deg,#278BFF,#48E7FF)",boxShadow:"0 0 20px #48E7FF"}}/></div>
  <KCaptions words={scene.caption} startFrame={0} framesPerWord={18}/>
  <KProgress steps={["تعديل","مزامنة","أجهزة"]} active={Math.min(2,Math.floor(f/30))}/>
 </KitStage>;
};
const DeleteScene:React.FC<{scene:Scene}> = ({scene}) => {
 const f=useCurrentFrame(),gone=Math.floor(f/22);
 return <KitStage seed={3}>
  <KTitle eyebrow="الجانب الذي قد يغيب" before={scene.title} highlight={scene.highlight} top={190}/>
  <div style={{position:"absolute",top:560,left:0,right:0,display:"flex",justifyContent:"space-evenly"}}>
   {["هاتف","حاسوب","لوحي"].map((v,i)=><div key={v} style={{width:250,height:430,borderRadius:38,border:"2px solid #6FAFD4",background:"linear-gradient(150deg,#17334B,#07111E)",padding:18,boxSizing:"border-box",opacity:gone>i?.24:1,transform:`translateY(${gone>i?26:0}px)`,transition:"none",color:"#F4F8FF",fontFamily:"Cairo,Arial,sans-serif",textAlign:"center"}}>
    <div style={{fontSize:20,color:"#48E7FF"}}>{v}</div><div style={{marginTop:90,fontSize:56,color:"#FFB56B"}}>{gone>i?"":"▤"}</div><div style={{fontSize:22,marginTop:22}}>{gone>i?"تمت الإزالة":"ملف المشروع"}</div>
   </div>)}
  </div>
  <div style={{position:"absolute",top:1120,left:0,right:0,display:"flex",justifyContent:"center"}}><KWarning title="الحذف قد ينتقل أيضاً" detail="إذا كان الملف متزامناً، فقد ينعكس الحذف على بقية الأجهزة."/></div>
  <KScan/>
  <KFocus left={130} top={570} width={820} height={450}/>
  <KCaptions words={scene.caption} framesPerWord={18}/>
 </KitStage>;
};
const BackupScene:React.FC<{scene:Scene}> = ({scene}) => {
 const f=useCurrentFrame(),p=interpolate(f,[0,35],[0,1],clamp);
 return <KitStage seed={4}>
  <KTitle eyebrow="الحل: نسخة مستقلة" before={scene.title} highlight={scene.highlight} top={190}/>
  <div style={{position:"absolute",top:610,left:0,right:0,display:"flex",justifyContent:"center",opacity:p,transform:`scale(${.88+.12*p})`}}>
   <div style={{width:640,height:410,borderRadius:34,background:"linear-gradient(145deg,rgba(37,96,135,.72),rgba(5,20,36,.92))",border:"2px solid #48E7FF88",boxShadow:"0 0 60px #278BFF44",padding:32,boxSizing:"border-box",fontFamily:"Cairo,Arial,sans-serif",color:"#F4F8FF",textAlign:"center"}}>
    <div style={{fontSize:28,color:"#48E7FF"}}>أرشيف مستقل</div><div style={{fontSize:76,marginTop:22}}>▣</div><div style={{fontSize:28,fontWeight:900}}>نسخة محفوظة</div><div style={{fontSize:20,color:"#A8C4DC",marginTop:12}}>الإصدار 01 · نقطة استعادة</div>
   </div>
  </div>
  <KConnector x1={540} y1={1080} x2={540} y2={1280}/>
  <div style={{position:"absolute",top:1290,left:0,right:0,display:"flex",justifyContent:"center"}}><KGlass title="استعادة الملف" detail="ارجع إلى إصدار محفوظ عند الحاجة" icon="↶" width={700}/></div>
  <KZoom label="نسخة منفصلة"/>
  <KCaptions words={scene.caption} framesPerWord={18}/>
  <KProgress steps={["حفظ","أرشفة","استعادة"]} active={Math.min(2,Math.floor(f/30))}/>
 </KitStage>;
};
const CloseScene:React.FC<{scene:Scene}> = ({scene}) => <KitStage seed={5}>
 <KTitle eyebrow="القاعدة العملية" before={scene.title} highlight={scene.highlight} top={180}/>
 <div style={{position:"absolute",top:590,left:90,right:90,display:"flex",justifyContent:"center"}}><KBeforeAfter before="مزامنة بين الأجهزة" after="نسخة مستقلة للاستعادة"/></div>
 <Copy top={1120}>لا تعتبر المزامنة بديلاً عن النسخ الاحتياطي.</Copy>
 <div style={{position:"absolute",top:1280,left:0,right:0,display:"flex",justifyContent:"center"}}><KEnding title="أبو محمد تك" subtitle="تقنية تفهمها، لا تحفظها فقط"/></div>
 <KCaptions words={scene.caption} framesPerWord={18}/>
</KitStage>;
const SceneContent:React.FC<{scene:Scene}> = ({scene}) => {
 switch(scene.kind){
  case "sync": return <SyncScene scene={scene}/>;
  case "delete": return <DeleteScene scene={scene}/>;
  case "backup": return <BackupScene scene={scene}/>;
  case "close": return <CloseScene scene={scene}/>;
  default: return <KitStage seed={1}><KTitle eyebrow="معلومة تقنية مهمة" before={scene.title} highlight={scene.highlight} top={220}/><div style={{position:"absolute",top:650,left:0,right:0,display:"flex",justifyContent:"center"}}><KPhone app="CLOUD SYNC" title="ملفاتك على أجهزتك" rows={["هاتفك","حاسوبك","جهازك اللوحي"]}/></div><div style={{position:"absolute",top:1290,left:0,right:0,display:"flex",justifyContent:"center"}}><KGlass title="مزامنة ≠ نسخة احتياطية" detail="وظيفتان مختلفتان تماماً" icon="☁" width={780}/></div><KCaptions words={scene.caption} framesPerWord={18}/><KProgress steps={["المزامنة","الخطر","الحماية"]} active={0}/></KitStage>;
 }
};
const SceneView:React.FC<{scene:Scene}> = ({scene}) => {
 const f=useCurrentFrame();
 const opacity=interpolate(f,[0,8,scene.duration-8,scene.duration],[0,1,1,0],clamp);
 return <AbsoluteFill style={{opacity}}><SceneContent scene={scene}/></AbsoluteFill>;
};
export const CloudSyncVideo:React.FC = () => <AbsoluteFill>{scenes.map(scene=><Sequence key={scene.id} from={scene.start} durationInFrames={scene.duration}><SceneView scene={scene}/></Sequence>)}</AbsoluteFill>;
