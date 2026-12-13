import React from "react";
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from "remotion";
import {KitStage,KTitle,KCaptions,KProgress,KConnector,KFocus,KZoom,KBeforeAfter,KWarning,KEnding} from "./kit/ProductionKit";
import sceneData from "../projects/kit-proof/scenes.json";

type Scene={id:string;start:number;duration:number;kind:string;title:string;highlight:string;caption:string[];event:string};
const scenes=sceneData.scenes as Scene[];
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const mix=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const base:React.CSSProperties={fontFamily:"Cairo,Arial,sans-serif",direction:"rtl",color:"#F4F8FF",boxSizing:"border-box"};
const cyan="#48E7FF",blue="#278BFF",amber="#FFB66E",red="#FF6478";

const Tag:React.FC<{children:React.ReactNode;color?:string}> = ({children,color=cyan})=><div style={{...base,fontSize:19,fontWeight:800,color,padding:"8px 15px",borderRadius:30,border:"1px solid "+color+"66",background:color+"16",display:"inline-flex",alignItems:"center",gap:8}}>{children}</div>;

const DevicePanel:React.FC<{name:string;status:string;file:string;version:string;accent?:string;delay?:number;removed?:boolean;newDevice?:boolean}> = ({name,status,file,version,accent=cyan,delay=0,removed=false,newDevice=false})=>{
 const f=useCurrentFrame(),p=mix(f,delay,delay+15);
 return <div style={{width:250,height:430,padding:9,borderRadius:36,background:"linear-gradient(145deg,#D9E7F6,#40556D 30%,#0B1728 78%,#9DB9D5)",boxShadow:"0 24px 60px #0009,0 0 30px "+accent+"22",opacity:p,transform:"translateY("+(1-p)*45+"px) scale("+(0.96+0.04*p)+")"}}>
  <div style={{height:"100%",borderRadius:28,background:"linear-gradient(155deg,#102944,#07111E)",padding:"24px 16px",position:"relative",overflow:"hidden",...base}}>
   <div style={{width:68,height:7,borderRadius:8,background:"#02070D",margin:"0 auto 22px"}}/>
   <div style={{display:"flex",justifyContent:"space-between",fontSize:16,color:"#A8C2DC"}}><span>{name}</span><span style={{color:accent}}>● متصل</span></div>
   <div style={{fontSize:23,fontWeight:900,textAlign:"right",marginTop:24}}>{status}</div>
   <div style={{marginTop:18,padding:14,borderRadius:16,background:"rgba(65,126,178,.18)",border:"1px solid "+accent+"55",opacity:removed?0.16:1,transform:removed?"scale(.94)":"scale(1)"}}>
    <div style={{fontSize:13,color:"#9DB8D3"}}>ملف حديث</div>
    <div style={{fontSize:18,fontWeight:800,marginTop:8}}>{file}</div>
    <div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:accent,marginTop:9}}><span>{version}</span><span>● محفوظ</span></div>
   </div>
   <div style={{marginTop:13,display:"grid",gap:9}}>
    {["مجلد العمل","صور المشروع","مستندات"].map((v,i)=><div key={v} style={{height:34,borderRadius:9,background:"rgba(118,159,198,.09)",border:"1px solid #8AB6DD22",display:"flex",alignItems:"center",padding:"0 10px",fontSize:14,color:"#B9CEE2"}}><span style={{color:i===0?accent:"#7696B5",marginLeft:8}}>▰</span>{v}</div>)}
   </div>
   {removed&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"rgba(5,10,18,.72)"}}><div style={{border:"2px solid "+red,color:red,borderRadius:16,padding:"12px 18px",fontSize:20,fontWeight:900,transform:"rotate(-8deg)"}}>تم حذف الملف</div></div>}
   {newDevice&&<div style={{position:"absolute",bottom:18,left:14,right:14,textAlign:"center",fontSize:13,color:cyan}}>جهاز جديد · جاهز للاستعادة</div>}
  </div>
 </div>;
};

const FlowLines:React.FC<{frame:number;mode?:"blue"|"red"}> = ({frame,mode="blue"})=>{
 const color=mode==="red"?red:cyan,p=mix(frame,8,48);
 return <svg viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}>
  <path d="M180 1040 C250 1120 380 1125 540 1170 C700 1125 830 1120 900 1040" fill="none" stroke={color} strokeWidth="4" strokeDasharray="12 13" opacity=".7"/>
  {[0,1,2].map((n)=><circle key={n} cx={180+n*360} cy={1040} r="8" fill={color} opacity={p}/>)}
  <circle cx={180+720*mix(frame,18,68)} cy={1040+130*Math.sin(mix(frame,18,68)*Math.PI)} r="13" fill={color} style={{filter:"drop-shadow(0 0 12px "+color+")"}} opacity={p}/>
 </svg>;
};

const HookScene:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),p=mix(f,5,34),pulse=1+Math.sin(f*.16)*.035;
 return <KitStage seed={11}>
  <KTitle eyebrow="فكرة يغفل عنها كثيرون" before={scene.title} highlight={scene.highlight} top={165}/>
  <div style={{position:"absolute",top:560,left:70,right:70,display:"flex",justifyContent:"space-between",gap:24,alignItems:"stretch"}}>
   <div style={{width:430,height:500,borderRadius:30,border:"1px solid #48E7FF66",background:"linear-gradient(145deg,#12395A,#071426)",padding:24,boxShadow:"0 20px 65px #0008",transform:"scale("+pulse+")",...base}}>
    <Tag>مزامنة مباشرة</Tag>
    <div style={{display:"flex",justifyContent:"space-around",marginTop:55,alignItems:"center"}}>
     {["هاتف","حاسوب","لوحي"].map((v,i)=><div key={v} style={{width:92,height:150,borderRadius:17,border:"2px solid #7DCFFF",background:"#09182A",display:"grid",placeItems:"center",fontSize:16,boxShadow:"0 0 22px #278BFF44",transform:"translateY("+Math.sin(f*.12+i)*8+"px)"}}><div><div style={{fontSize:29,color:cyan,textAlign:"center"}}>▣</div><div>{v}</div><div style={{fontSize:11,color:cyan,marginTop:7}}>متصل</div></div></div>)}
    </div>
    <div style={{marginTop:42,textAlign:"center",fontSize:22,fontWeight:900}}>تغييرات تنتقل للجميع</div>
    <div style={{height:5,background:"#163C5C",borderRadius:9,marginTop:20,overflow:"hidden"}}><div style={{height:"100%",width:(p*100)+"%",background:cyan}}/></div>
   </div>
   <div style={{width:430,height:500,borderRadius:30,border:"1px solid #FFB66E88",background:"linear-gradient(145deg,#45301F,#111522)",padding:24,boxShadow:"0 20px 65px #0008",...base}}>
    <Tag color={amber}>نسخة مستقلة</Tag>
    <div style={{width:190,height:205,margin:"42px auto 0",borderRadius:24,border:"2px solid #FFC078",background:"linear-gradient(145deg,#6C482A,#172235)",display:"grid",placeItems:"center",boxShadow:"0 0 38px #FFB66E33",transform:"translateY("+(1-p)*35+"px)"}}>
     <div style={{textAlign:"center"}}><div style={{fontSize:76,color:amber}}>▤</div><div style={{fontSize:19,fontWeight:900}}>أرشيف مؤرخ</div><div style={{fontSize:13,color:"#F4D9BD",marginTop:8}}>نقطة استعادة</div></div>
    </div>
    <div style={{marginTop:42,textAlign:"center",fontSize:22,fontWeight:900}}>إصدار محفوظ للرجوع</div>
    <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:20}}>{["01","02","03"].map((v,i)=><div key={v} style={{padding:"8px 16px",borderRadius:10,background:"#6A482B66",border:"1px solid #FFC07855",fontSize:15,opacity:i===2?p:1}}>{v}</div>)}</div>
   </div>
  </div>
  <div style={{position:"absolute",top:1160,left:90,right:90,textAlign:"center",fontSize:25,color:"#C6D9EC"}}>التشابه في الشكل لا يعني أن الوظيفة واحدة</div>
  <KCaptions words={scene.caption} framesPerWord={18}/>
  <KProgress steps={["تزامن","خطر","استعادة"]} active={0}/>
 </KitStage>;
};

const SyncScene:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),p=mix(f,4,58);
 return <KitStage seed={22}>
  <KTitle eyebrow="كيف تعمل المزامنة؟" before={scene.title} highlight={scene.highlight} top={160}/>
  <div style={{position:"absolute",top:550,left:0,right:0,display:"flex",justifyContent:"space-evenly",alignItems:"center"}}>
   <DevicePanel name="هاتفك" status="مساحة العمل" file="عرض_المشروع.fig" version={f>34?"تم التحديث · 02":"الإصدار · 01"} delay={0}/>
   <DevicePanel name="حاسوبك" status="ملفات الفريق" file="عرض_المشروع.fig" version={f>42?"وصل التحديث · 02":"الإصدار · 01"} delay={8}/>
   <DevicePanel name="جهازك اللوحي" status="آخر الملفات" file="عرض_المشروع.fig" version={f>50?"وصل التحديث · 02":"الإصدار · 01"} delay={16}/>
  </div>
  <FlowLines frame={f}/>
  <div style={{position:"absolute",top:1180,left:190,right:190,borderRadius:25,padding:24,background:"linear-gradient(100deg,#16466B,#0A1C31)",border:"1px solid #48E7FF88",boxShadow:"0 0 42px #278BFF33",textAlign:"center",...base,opacity:p}}>
   <div style={{fontSize:18,color:cyan}}>حدث التغيير على الهاتف</div>
   <div style={{fontSize:28,fontWeight:900,marginTop:8}}>تم إرسال الإصدار 02 إلى الأجهزة المرتبطة</div>
   <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:18}}>{["تعديل","رفع","استقبال"].map((v,i)=><Tag key={v}>{v}</Tag>)}</div>
  </div>
  <KCaptions words={scene.caption} framesPerWord={18}/>
  <KProgress steps={["تعديل","نقل","تحديث"]} active={Math.min(2,Math.floor(f/27))}/>
 </KitStage>;
};

const DeleteScene:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),removed=f>30;
 return <KitStage seed={33}>
  <KTitle eyebrow="نفس المسار… نتيجة مختلفة" before={scene.title} highlight={scene.highlight} top={160}/>
  <div style={{position:"absolute",top:555,left:0,right:0,display:"flex",justifyContent:"space-evenly",alignItems:"center"}}>
   <DevicePanel name="الهاتف" status="ملف المشروع" file="عرض_المشروع.fig" version="طلب حذف" accent={red} delay={0} removed={removed}/>
   <DevicePanel name="الحاسوب" status="ملفات الفريق" file="عرض_المشروع.fig" version="بانتظار التحديث" accent={red} delay={7} removed={f>48}/>
   <DevicePanel name="الجهاز اللوحي" status="آخر الملفات" file="عرض_المشروع.fig" version="بانتظار التحديث" accent={red} delay={14} removed={f>64}/>
  </div>
  <svg viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
   <path d="M170 1050 L910 1050" stroke={red} strokeWidth="4" strokeDasharray="10 14" opacity=".65"/>
   <circle cx={170+740*mix(f,20,70)} cy="1050" r="18" fill={red} style={{filter:"drop-shadow(0 0 18px "+red+")"}}/>
   <circle cx="170" cy="1050" r={20+mix(f,12,35)*55} fill="none" stroke={red} strokeWidth="3" opacity={1-mix(f,12,35)}/>
  </svg>
  <div style={{position:"absolute",top:1140,left:110,right:110,display:"flex",justifyContent:"center"}}><KWarning title="الحذف قد ينتقل إلى الجميع" detail="المزامنة تعكس حالة الملف؛ فإذا حُذف، قد يتكرر الحذف على الأجهزة المرتبطة."/></div>
  <KFocus left={105} top={545} width={870} height={455}/>
  <KCaptions words={scene.caption} framesPerWord={18}/>
  <KProgress steps={["حذف محلي","انتقال الطلب","اختفاء النسخ"]} active={Math.min(2,Math.floor(f/27))}/>
 </KitStage>;
};

const BackupScene:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),vault=mix(f,4,22),restore=mix(f,28,65),finish=mix(f,58,82);
 return <KitStage seed={44}>
  <KTitle eyebrow="ما الذي يحميك فعلاً؟" before={scene.title} highlight={scene.highlight} top={160}/>
  <div style={{position:"absolute",top:560,left:65,right:65,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
   <div style={{width:300,height:440,borderRadius:28,padding:20,background:"linear-gradient(145deg,#392D25,#111A27)",border:"1px solid #FFC07888",boxShadow:"0 20px 55px #0008",...base,opacity:vault}}>
    <Tag color={amber}>أرشيف مستقل</Tag>
    <div style={{fontSize:23,fontWeight:900,marginTop:24}}>إصدارات محفوظة</div>
    {["اليوم · 09:30","أمس · 18:10","قبل 7 أيام"].map((v,i)=><div key={v} style={{marginTop:18,padding:14,borderRadius:13,background:i===0?"#81572D66":"#FFFFFF0A",border:"1px solid #FFC07844",fontSize:17,display:"flex",justifyContent:"space-between"}}><span>{v}</span><span style={{color:amber}}>▤</span></div>)}
    <div style={{fontSize:15,color:"#E9CBAA",marginTop:22}}>نسخ منفصلة عن التغييرات اليومية</div>
   </div>
   <div style={{width:300,textAlign:"center",...base}}>
    <div style={{fontSize:18,color:cyan}}>اختيار نقطة الاستعادة</div>
    <div style={{height:8,borderRadius:8,background:"#18344D",marginTop:24,overflow:"hidden"}}><div style={{height:"100%",width:(restore*100)+"%",background:"linear-gradient(90deg,#278BFF,#48E7FF)",boxShadow:"0 0 20px "+cyan}}/></div>
    <div style={{fontSize:18,marginTop:16,color:"#BBD2E8"}}>{f<28?"جاهز للاستعادة":f<65?"جارٍ استرجاع الإصدار":"اكتملت الاستعادة"}</div>
    <div style={{fontSize:72,color:cyan,marginTop:28,opacity:restore}}>➜</div>
   </div>
   <DevicePanel name="هاتف جديد" status="استعادة الملفات" file="عرض_المشروع.fig" version="الإصدار المستعاد" accent={cyan} delay={58} newDevice={finish>.7}/>
  </div>
  <div style={{position:"absolute",top:1100,left:100,right:100,textAlign:"center",padding:24,borderRadius:22,background:"#0C263C",border:"1px solid #48E7FF55",...base,opacity:finish}}>
   <div style={{fontSize:26,fontWeight:900,color:cyan}}>نسخة مستقلة = فرصة للرجوع</div>
   <div style={{fontSize:19,color:"#B9D0E4",marginTop:9}}>احتفظ بإصدارات متعددة، ولا تجعل النسخة الاحتياطية متصلة بمسار الحذف نفسه.</div>
  </div>
  <KZoom label="نقطة استعادة"/>
  <KCaptions words={scene.caption} framesPerWord={18}/>
  <KProgress steps={["حفظ إصدار","اختيار تاريخ","استعادة"]} active={Math.min(2,Math.floor(f/27))}/>
 </KitStage>;
};

const CloseScene:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),p=mix(f,5,35);
 return <KitStage seed={55}>
  <KTitle eyebrow="احفظ هذه القاعدة" before={scene.title} highlight={scene.highlight} top={150}/>
  <div style={{position:"absolute",top:570,left:70,right:70,display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
   <div style={{height:440,borderRadius:28,padding:24,background:"linear-gradient(150deg,#103C60,#081626)",border:"1px solid #48E7FF88",...base,opacity:p,transform:"translateY("+(1-p)*35+"px)"}}>
    <Tag>المزامنة</Tag>
    <div style={{fontSize:31,fontWeight:900,marginTop:30}}>تعمل عبر الأجهزة</div>
    <div style={{display:"flex",justifyContent:"space-around",marginTop:55}}>
     {["هاتف","حاسوب","لوحي"].map(v=><div key={v} style={{width:75,height:125,borderRadius:15,border:"2px solid #65CFFF",display:"grid",placeItems:"center",fontSize:14}}><span style={{fontSize:26,color:cyan}}>▣</span>{v}</div>)}
    </div>
    <div style={{marginTop:40,textAlign:"center",fontSize:19,color:"#C6E9F8"}}>تحديثات متبادلة</div>
   </div>
   <div style={{height:440,borderRadius:28,padding:24,background:"linear-gradient(150deg,#49331F,#111724)",border:"1px solid #FFC07888",...base,opacity:p,transform:"translateY("+(1-p)*55+"px)"}}>
    <Tag color={amber}>النسخ الاحتياطي</Tag>
    <div style={{fontSize:31,fontWeight:900,marginTop:30}}>يحفظ نقاط رجوع</div>
    <div style={{margin:"45px auto 0",width:170,height:130,borderRadius:20,border:"2px solid #FFC078",display:"grid",placeItems:"center",fontSize:62,color:amber,boxShadow:"0 0 30px #FFB66E22"}}>▤</div>
    <div style={{marginTop:40,textAlign:"center",fontSize:19,color:"#F4D9BD"}}>إصدارات مستقلة</div>
   </div>
  </div>
  <div style={{position:"absolute",top:1080,left:90,right:90,textAlign:"center",fontSize:28,fontWeight:900,color:"#F4F8FF"}}>زامِن للعمل… واحتفظ للاستعادة</div>
  <div style={{position:"absolute",top:1190,left:0,right:0,display:"flex",justifyContent:"center"}}><KEnding title="أبو محمد تك" subtitle="تقنية تفهمها، لا تحفظها فقط"/></div>
  <KCaptions words={scene.caption} framesPerWord={18}/>
 </KitStage>;
};

const SceneContent:React.FC<{scene:Scene}> = ({scene})=>{
 switch(scene.kind){
  case "hook":return <HookScene scene={scene}/>;
  case "sync":return <SyncScene scene={scene}/>;
  case "delete":return <DeleteScene scene={scene}/>;
  case "backup":return <BackupScene scene={scene}/>;
  case "close":return <CloseScene scene={scene}/>;
  default:return <HookScene scene={scene}/>;
 }
};
const SceneView:React.FC<{scene:Scene}> = ({scene})=>{
 const f=useCurrentFrame(),opacity=interpolate(f,[0,7,scene.duration-7,scene.duration],[0,1,1,0],clamp);
 return <AbsoluteFill style={{opacity}}><SceneContent scene={scene}/></AbsoluteFill>;
};
export const CloudSyncVideo:React.FC=()=> <AbsoluteFill>{scenes.map(scene=><Sequence key={scene.id} from={scene.start} durationInFrames={scene.duration}><SceneView scene={scene}/></Sequence>)}</AbsoluteFill>;
