import React from "react";
import {
  AbsoluteFill, Audio, Composition, Img, interpolate, Sequence, staticFile,
  useCurrentFrame, useVideoConfig, Easing, spring
} from "remotion";

const C = {
  ink: "#050914", navy: "#071426", cyan: "#52E8F5", blue: "#397BFF",
  violet: "#A78BFA", paper: "#F4EBDD", gold: "#E9C77A", white: "#F7FAFF",
  muted: "#9EADC3", green: "#7BE0B5"
};
const font = "Cairo, Arial, sans-serif";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const fadeOut = (f: number, end: number, span = 22) =>
  interpolate(f, [end-span, end], [1, 0], clamp);
const rise = (f: number, delay = 0, span = 24) =>
  interpolate(f, [delay, delay+span], [34, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
const alpha = (f: number, delay = 0, span = 18) =>
  interpolate(f, [delay, delay+span], [0, 1], clamp);

const Text = ({children, size=44, color=C.white, weight=800, style={}}: any) => (
  <div dir="rtl" style={{fontFamily:font, fontSize:size, fontWeight:weight, color,
    textAlign:"center", lineHeight:1.35, textShadow:"0 8px 34px #0009", ...style}}>{children}</div>
);
const Tag = ({children, color=C.cyan}: any) => (
  <div style={{fontFamily:font, color, border:`1px solid ${color}66`, background:`${color}12`,
    borderRadius:999, padding:"9px 20px", fontSize:20, fontWeight:800, letterSpacing:1}}>{children}</div>
);
const Brand = ({src, size=76}: {src:string;size?:number}) => (
  <Img src={staticFile(src)} style={{width:size,height:size,objectFit:"contain",filter:"brightness(0) invert(1)"}}/>
);
const Grain = () => <AbsoluteFill style={{pointerEvents:"none",opacity:.075,backgroundImage:"radial-gradient(#fff 0.55px,transparent .55px)",backgroundSize:"5px 5px"}}/>;
const CrossFade:React.FC<{duration:number;children:React.ReactNode}>=({duration,children})=>{
  const f=useCurrentFrame();
  const opacity=interpolate(f,[0,10,duration-10,duration],[0,1,1,0],clamp);
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};
const CameraRig:React.FC<{children:React.ReactNode;seed?:number}>=({children,seed=0})=>{
  const f=useCurrentFrame();
  const z=1.025+0.012*Math.sin((f+seed*19)/95);
  const x=7*Math.sin((f+seed*23)/83), y=9*Math.cos((f+seed*13)/107);
  return <AbsoluteFill style={{overflow:"hidden"}}><AbsoluteFill style={{transform:"translate3d("+x+"px,"+y+"px,0) scale("+z+")",transformOrigin:"center center"}}>{children}</AbsoluteFill></AbsoluteFill>;
};

const Opening: React.FC = () => {
  const f=useCurrentFrame(), {fps}=useVideoConfig();
  const papers=Array.from({length:18},(_,i)=>i);
  const drift=interpolate(f,[0,90,119],[0,-34,-180],clamp);
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 20%,#24364a 0%,#101a2a 42%,#050914 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",left:-80,right:-80,bottom:260,height:700,transform:"perspective(900px) rotateX(58deg)",background:"linear-gradient(180deg,#29384a,#111b2a)",borderTop:"2px solid #8293a855",boxShadow:"0 -40px 100px #0008"}}/>
    <div style={{position:"absolute",top:190,left:120,width:840,height:500,border:"2px solid #91A7C355",borderRadius:28,background:"linear-gradient(145deg,#1c2c3e,#101a29)",boxShadow:"0 35px 90px #0009",transform:`translateY(${Math.sin(f/18)*4}px) rotateX(2deg)`}}>
      <div style={{height:34,background:"#34485c",borderRadius:"26px 26px 0 0",display:"flex",alignItems:"center",gap:10,padding:"0 22px"}}>
        {[0,1,2].map(i=><i key={i} style={{width:9,height:9,borderRadius:20,background:["#f18b80","#e7c36c","#6fd4a8"][i]}}/>)}
      </div>
      <div style={{padding:34,display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        {Array.from({length:6},(_,i)=><div key={i} style={{height:58,borderRadius:9,background:"#8192a51b",border:"1px solid #9fb2c42b"}}/>)}
      </div>
    </div>
    <div style={{position:"absolute",top:1050,left:100,right:100,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:.6}}>
      <div style={{width:190,height:22,background:"#8e9daf",borderRadius:20,filter:"blur(1px)"}}/>
      <div style={{width:130,height:22,background:"#8e9daf",borderRadius:20}}/>
    </div>
    {papers.map(i=>{
      const x=(i*137)%1020-20, y=400+(i*83)%1050;
      const lift=interpolate(f,[0,34,90,119],[0,(i%4)*-28,-130-drift,-620],clamp);
      const rotate=(i%2?1:-1)*(f*.45+i*17);
      const scale=interpolate(f,[0,100,119],[1,1,.28],clamp);
      return <div key={i} style={{position:"absolute",left:x,top:y+lift,width:150+(i%3)*18,height:190+(i%4)*12,
        background:i%3===0?"#e8ddc7":i%3===1?"#f7f0e3":"#d8d2c4",borderRadius:5,
        boxShadow:"0 18px 32px #0008",transform:`rotate(${rotate}deg) scale(${scale})`,
        opacity:interpolate(f,[0,15,112,119],[0,.98,.95,0],clamp),padding:17,boxSizing:"border-box"}}>
        <div style={{height:8,width:"55%",background:"#8c8a8066",marginBottom:17}}/>
        {[0,1,2,3,4].map(k=><div key={k} style={{height:5,marginBottom:12,width:`${55+(k*13+i*7)%40}%`,background:"#77776e55"}}/>)}
        <div style={{position:"absolute",bottom:17,left:17,width:38,height:38,border:"2px solid #9b8e7666",borderRadius:8}}/>
      </div>;
    })}
    <div style={{position:"absolute",top:105,left:0,right:0,opacity:alpha(f,0),transform:`translateY(${rise(f,0)}px) scale(${0.92+0.08*spring({frame:f,fps:30,config:{damping:12,stiffness:170}})})`}}>
      <Text size={76}>وقتك يضيع هنا؟</Text>
    </div>
    <Grain/>
  </AbsoluteFill>;
};

const Notebook: React.FC = () => {
  const f=useCurrentFrame();
  const docs=[0,1,2].map(i=>({x:160+i*5,y:520+i*185,delay:i*18}));
  const flow=interpolate(f,[0,80,180,300],[0,1,1,0],clamp);
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 45%,#173a50 0%,#0b1c32 48%,#050914 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(#8deaff0b 1px,transparent 1px),linear-gradient(90deg,#8deaff0b 1px,transparent 1px)",backgroundSize:"72px 72px",transform:"perspective(700px) rotateX(12deg) scale(1.2)"}}/>
    <div style={{position:"absolute",top:130,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",gap:22,opacity:alpha(f,5)}}>
      <Brand src="three-ai-tools/notebooklm.svg" size={62}/>
      <div style={{fontFamily:font,fontSize:32,fontWeight:900,color:C.white,letterSpacing:1}}>GEMINI NOTEBOOK</div>
    </div>
    <div style={{position:"absolute",top:215,left:0,right:0,display:"flex",justifyContent:"center"}}>
      <Tag color={C.cyan}>NotebookLM سابقاً</Tag>
    </div>
    <div style={{position:"absolute",top:650,left:100,width:340,height:520,border:"1px solid #7bdcf355",borderRadius:26,background:"linear-gradient(145deg,#dcebf0 0%,#a9c4d1 100%)",boxShadow:"0 25px 90px #0008",padding:24,boxSizing:"border-box",transform:`translateX(${interpolate(f,[0,55,110],[180,0,0],clamp)}px)`,opacity:alpha(f,0,20)}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:26}}><span style={{fontSize:18,color:"#365266",fontWeight:900}}>03</span><span style={{color:"#365266"}}>03</span></div>
      {["#3e85a8","#5c8f79","#8c79ad"].map((tone,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:13,background:"#fff9",padding:15,borderRadius:12,marginBottom:13}}>
        <div style={{width:38,height:44,borderRadius:7,background:tone,display:"grid",placeItems:"center"}}><Brand src="three-ai-tools/file-text.svg" size={26}/></div>
        <div style={{flex:1}}>{[0,1,2].map(k=><div key={k} style={{height:5,margin:"7px 0",width:`${80-k*14}%`,background:"#36526644",borderRadius:8}}/>)}</div>
      </div>)}
    </div>
    <svg style={{position:"absolute",left:0,top:0,width:"100%",height:"100%"}} viewBox="0 0 1080 1920">
      <path d="M450 900 C560 900 510 950 610 950" stroke={C.cyan} strokeWidth="4" fill="none" strokeDasharray="12 15" opacity={flow}/>
      <circle cx="535" cy="930" r="9" fill={C.cyan} opacity={flow}><animate attributeName="r" values="5;12;5" dur="1.4s" repeatCount="indefinite"/></circle>
    </svg>
    <div style={{position:"absolute",top:740,left:470,width:180,height:180,borderRadius:"50%",border:"2px solid #5ce5f577",boxShadow:"0 0 70px #27d7e555,inset 0 0 50px #27d7e522",display:"grid",placeItems:"center",opacity:alpha(f,35),transform:`scale(${interpolate(f,[30,80,120],[.7,1,1],clamp)})`}}>
      <div style={{width:96,height:96,borderRadius:26,background:"linear-gradient(135deg,#55e9ed,#477dff)",display:"grid",placeItems:"center",fontSize:52,color:"#061324",fontWeight:900}}>✦</div>
    </div>
    <div style={{position:"absolute",top:670,right:90,width:350,minHeight:470,borderRadius:26,border:"1px solid #8ce9ef66",background:"linear-gradient(145deg,#112a40ee,#0b1b2eee)",padding:28,boxSizing:"border-box",boxShadow:"0 30px 90px #0009",opacity:alpha(f,105)*fadeOut(f,340,18),transform:`translateY(${rise(f,105)}px) scale(${interpolate(f,[105,310,340],[1,1,1.22],clamp)})`}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:30}}><Brand src="three-ai-tools/book-open-text.svg" size={28}/><div style={{width:10,height:10,borderRadius:20,background:C.green,boxShadow:"0 0 20px #7be0b5"}}/></div>
      <div style={{marginTop:26,background:"#143e50",border:"1px solid #5ce5f577",borderRadius:12,padding:14}}>
        <div style={{fontFamily:"monospace",color:C.cyan,fontSize:22,fontWeight:900,textAlign:"right"}}>04</div>
        <div style={{height:6,background:"#a4dbe555",borderRadius:9,marginTop:12,width:"74%"}}/>
      </div>
    </div>
    <div style={{position:"absolute",bottom:160,left:0,right:0,opacity:fadeOut(f,330,28)}}>
      <Text size={43}>جواب موثّق</Text>
    </div>
    <Grain/>
  </AbsoluteFill>;
};

const Whisper: React.FC = () => {
  const f=useCurrentFrame();
  const bars=Array.from({length:43},(_,i)=>i);
  const chars=Array.from("هذا نص تجريبي");
  const reveal=interpolate(f,[12,104],[0,chars.length],{...clamp,easing:Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#18275e 0%,#0b1230 50%,#040817 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,background:"repeating-linear-gradient(0deg,transparent 0 63px,#6a85ff12 64px),repeating-linear-gradient(90deg,transparent 0 63px,#6a85ff12 64px)"}}/>
    <div style={{position:"absolute",top:145,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",gap:18,fontFamily:font,fontSize:44,fontWeight:900,color:C.white,letterSpacing:5,opacity:alpha(f,4)}}><Brand src="three-ai-tools/audio-waveform.svg" size={56}/>WHISPER</div>
    <div style={{position:"absolute",top:510,left:35,right:35,height:370,display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:alpha(f,10),transform:`scaleX(${interpolate(f,[250,300],[1,.12],clamp)})`}}>
      {bars.map(i=>{
        const wave=(Math.sin(i*.72)*.5+.5)*Math.exp(-Math.pow((i-21)/19,2));
        const h=22+wave*(100+75*Math.abs(Math.sin(f/12+i*.29)));
        return <div key={i} style={{width:8,height:h,borderRadius:8,background:`linear-gradient(180deg,${i%3===0?C.cyan:C.blue},#8b7cff)`,boxShadow:"0 0 18px #5b8cff77",transform:`scaleY(${.65+.35*Math.sin(f/8+i)})`}}/>;
      })}
    </div>
    <div style={{position:"absolute",top:1010,left:80,right:80,height:300,borderRadius:32,border:"1px solid #829bff55",background:"linear-gradient(145deg,#17234cdd,#0b1535ee)",boxShadow:"0 30px 100px #0009",display:"flex",alignItems:"center",justifyContent:"center",padding:30,boxSizing:"border-box"}}>
      <div dir="rtl" style={{fontFamily:font,fontSize:68,fontWeight:900,color:C.white,letterSpacing:0,textAlign:"center",textShadow:"0 0 35px #668bff88"}}>
        {chars.map((ch,i)=><span key={i} style={{display:"inline-block",opacity:interpolate(reveal,[i,i+.85],[0,1],clamp),transform:`translateY(${interpolate(reveal,[i,i+1],[24,0],clamp)}px)`,color:i<reveal?C.white:"#8293bd"}}>{ch===" "?" ":ch}</span>)}
      </div>
    </div>
    <div style={{position:"absolute",top:1400,left:0,right:0,display:"flex",justifyContent:"center",gap:14,opacity:alpha(f,170)}}>
      <Tag color={C.violet}>صوت</Tag><div style={{fontSize:30,color:C.cyan}}>→</div><Tag color={C.cyan}>نص</Tag>
    </div>
    <Grain/>
  </AbsoluteFill>;
};

const Ollama: React.FC = () => {
  const f=useCurrentFrame();
  const nodes=Array.from({length:14},(_,i)=>i);
  const pulse=1+.035*Math.sin(f/8);
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 45%,#18372f 0%,#0a211e 47%,#040e12 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(#79e2b30b 1px,transparent 1px),linear-gradient(90deg,#79e2b30b 1px,transparent 1px)",backgroundSize:"54px 54px"}}/>
    <div style={{position:"absolute",top:140,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",gap:20,opacity:alpha(f,5)}}><Brand src="three-ai-tools/ollama.svg" size={68}/><div style={{fontFamily:font,fontSize:46,fontWeight:900,color:C.white}}>OLLAMA</div></div>
    <div style={{position:"absolute",top:420,left:135,width:810,height:950,borderRadius:46,border:"2px solid #7be0b566",background:"linear-gradient(145deg,#102c29,#091c1e)",boxShadow:"0 30px 100px #0009,inset 0 0 80px #49bd8c12",transform:`scale(${pulse})`}}>
      <div style={{height:78,borderBottom:"1px solid #7be0b533",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 34px"}}>
        <span style={{fontFamily:"monospace",fontSize:18,color:C.green,letterSpacing:2}}>01</span>
        <Brand src="three-ai-tools/server.svg" size={30}/>
      </div>
      <div style={{position:"absolute",left:95,top:150,width:620,height:500,borderRadius:32,border:"2px solid #6fd8ad66",background:"linear-gradient(145deg,#173d36,#0b211f)",boxShadow:"inset 0 0 80px #6fd8ad14"}}>
        {[0,1,2].map(i=><div key={i} style={{position:"absolute",left:40,right:40,top:55+i*130,height:92,borderRadius:15,border:"1px solid #7be0b544",background:"#0b1a1c",display:"flex",alignItems:"center",padding:"0 22px",gap:18}}>
          <div style={{width:48,height:48,borderRadius:12,background:"#174a3b",display:"grid",placeItems:"center",color:C.green,fontSize:24}}>▦</div>
          <div style={{flex:1}}><div style={{height:8,width:`${76-i*11}%`,background:"#7be0b577",borderRadius:10,marginBottom:13}}/><div style={{height:6,width:"48%",background:"#5e918077",borderRadius:10}}/></div>
        </div>)}
      </div>
      <div style={{position:"absolute",bottom:85,left:70,right:70,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      </div>
    </div>
    <div style={{position:"absolute",top:880,left:0,right:0,display:"flex",justifyContent:"center",gap:30,opacity:alpha(f,60)}}>
      <div style={{border:"1px solid #7be0b566",background:"#0a211e",padding:"17px 28px",borderRadius:18,fontFamily:font,color:C.green,fontSize:22,fontWeight:800}}>بعد تنزيله</div>
    </div>
    <div style={{position:"absolute",top:1490,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",gap:24,opacity:alpha(f,140)}}>
      <div style={{width:74,height:74,borderRadius:50,border:"2px solid #7be0b5",display:"grid",placeItems:"center"}}><Brand src="three-ai-tools/cloud-off.svg" size={40}/></div>
      <Text size={34} color={C.green}>يعمل دون إنترنت</Text>
    </div>
    {nodes.map(i=>{
      const angle=i*Math.PI*2/nodes.length, r=interpolate(f,[260,310],[480,36],clamp);
      const x=540+Math.cos(angle)*r, y=900+Math.sin(angle)*r;
      return <div key={i} style={{position:"absolute",left:x,top:y,width:8,height:8,borderRadius:10,background:C.green,boxShadow:"0 0 18px #7be0b5",opacity:.4+.5*Math.sin(f/9+i)}}/>;
    })}
    <Grain/>
  </AbsoluteFill>;
};

const Summary: React.FC = () => {
  const f=useCurrentFrame();
  const items=[{n:"01",t:"اقرأ",c:C.cyan,icon:"▤"},{n:"02",t:"فرّغ",c:C.violet,icon:"≋"},{n:"03",t:"شغّل محلياً",c:C.green,icon:"⌘"}];
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 35%,#202c47 0%,#0b1222 52%,#04070e 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 50% 50%,transparent 0 25%,#0005 75%)"}}/>
    <div style={{position:"absolute",top:245,left:0,right:0,opacity:alpha(f,4),transform:`translateY(${rise(f,4)}px)`}}>
    </div>
    <div style={{position:"absolute",top:670,left:90,right:90,display:"flex",flexDirection:"column",gap:24}}>
      {items.map((item,i)=><div key={item.n} style={{height:190,borderRadius:30,border:`1px solid ${item.c}77`,background:`linear-gradient(100deg,${item.c}18,#111b2cdd)`,display:"flex",alignItems:"center",padding:"0 42px",gap:28,opacity:alpha(f,16+i*20),transform:`translateX(${interpolate(f,[16+i*20,44+i*20],[90,0],clamp)}px)`}}>
        <div style={{width:100,height:100,borderRadius:24,background:`${item.c}22`,border:`1px solid ${item.c}88`,display:"grid",placeItems:"center",fontSize:48,color:item.c}}>{item.icon}</div>
        <div style={{flex:1,textAlign:"right",fontFamily:font,color:C.white,fontSize:44,fontWeight:900}} dir="rtl">{item.t}</div>
        <div style={{fontFamily:"monospace",fontSize:20,color:item.c}}>{item.n}</div>
      </div>)}
    </div>
    <div style={{position:"absolute",bottom:270,left:0,right:0,opacity:alpha(f,75),transform:`scale(${interpolate(f,[75,115],[.85,1],clamp)})`}}>
      <div style={{width:760,margin:"0 auto",height:2,background:"linear-gradient(90deg,transparent,#e8c77a,transparent)"}}/>
      <div style={{marginTop:28}}><Text size={42} color={C.gold}>راجع النتائج دائماً</Text></div>
    </div>
    <Grain/>
  </AbsoluteFill>;
};

type VoiceTiming = { totalFrames:number; scenes:ReadonlyArray<{id:string;text:string;startFrame:number;endFrame:number}> };
const VoiceSubtitles:React.FC<{timing:VoiceTiming}> = ({timing}) => {
  const frame=useCurrentFrame();
  const active=timing.scenes.find(s=>frame>=s.startFrame && frame<s.endFrame);
  if(!active) return null;
  return <>
  <div dir="rtl" style={{position:"absolute",top:56,left:54,zIndex:25,padding:"8px 14px",
    borderRadius:12,background:"rgba(3,8,18,.78)",border:"1px solid #9fb4ca66",
    color:"#d9e4f2",fontFamily:font,fontSize:17,fontWeight:700}}>
    تعليق صوتي مولّد بالذكاء الاصطناعي
  </div>
  <div dir="rtl" style={{position:"absolute",left:70,right:70,bottom:125,zIndex:20,
    padding:"22px 30px",borderRadius:22,background:"rgba(3,8,18,.82)",
    border:"1px solid #7cecff88",boxShadow:"0 12px 42px #0009",
    color:"#fff",fontFamily:font,fontSize:31,fontWeight:800,lineHeight:1.55,
    textAlign:"center",textShadow:"0 2px 10px #000"}}>{active.text}</div>
  </>;
};
export const ThreeAITools: React.FC<{timing:VoiceTiming}> = ({timing}) => {
  const scenes:any={opening:<Opening/>,notebook:<Notebook/>,whisper:<Whisper/>,ollama:<Ollama/>,summary:<Summary/>};
  const sfx=["sfx-click.wav","sfx-swipe.wav","sfx-appear.wav"];
  return <AbsoluteFill style={{background:C.ink}}>
    <Audio src={staticFile("three-ai-tools/voice.wav")} volume={1}/>
    {timing.scenes.slice(1).map((scene,i)=><Sequence key={"sfx-"+scene.id} from={Math.max(0,scene.startFrame-8)} durationInFrames={24}>
      <Audio src={staticFile("three-ai-tools/"+sfx[i%sfx.length])} volume={0.18}/>
    </Sequence>)}
    <style>{`@font-face{font-family:Cairo;src:url("${staticFile("three-ai-tools/Cairo[slnt,wght].ttf")}") format("truetype");font-weight:100 900;font-style:normal;font-display:block}*{box-sizing:border-box}`}</style>
    {timing.scenes.map((scene,i)=><Sequence key={scene.id} from={scene.startFrame} durationInFrames={Math.max(1,scene.endFrame-scene.startFrame)}>
      <CrossFade duration={Math.max(1,scene.endFrame-scene.startFrame)}>
        <CameraRig seed={i}>{scenes[scene.id]}</CameraRig>
      </CrossFade>
    </Sequence>)}
    <VoiceSubtitles timing={timing}/>
  </AbsoluteFill>;
};
