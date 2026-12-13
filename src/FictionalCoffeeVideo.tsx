import React from "react";
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing } from "remotion";

const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const ease=Easing.inOut(Easing.cubic);
const cream="#f4e8d5", ink="#24150f", copper="#bd7547", coffee="#32180f";
const Arabic:React.FC<{children:React.ReactNode;style?:React.CSSProperties}>=({children,style})=><div dir="rtl" style={{fontFamily:"Arial,sans-serif",color:cream,textShadow:"0 3px 18px #1a0d09",...style}}>{children}</div>;
const Bean:React.FC<{x:number;y:number;scale?:number;rotate?:number;color?:string}> = ({x,y,scale=1,rotate=0,color="#70402a"})=><g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}><ellipse rx="22" ry="31" fill={color} stroke="#2b130d" strokeWidth="3"/><path d="M-3 -25 Q-18 -4 3 25 Q16 5 3 -25" fill="none" stroke="#d89a60" strokeWidth="4" opacity=".72"/></g>;

const Beans:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:"linear-gradient(125deg,#100b08,#4a2818 48%,#170e09)"}}>
  <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 26% 32%,#b36a3b55,transparent 48%)"}}/>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
    <path d="M0 1320 Q240 1250 480 1320 T1080 1280 V1920 H0Z" fill="#21130e"/>
    <g transform="translate(0 0)">{Array.from({length:30},(_,i)=>{const x=70+(i*173)%940;const y=120+((i*149+f*14+i%4*70)%1050);return <Bean key={i} x={x} y={y} scale={.65+(i%4)*.16} rotate={f*5+i*37} color={i%3===0?"#a36a3e":i%3===1?"#70402a":"#4b2619"}/>})}</g>
    <g transform={`translate(540 1490) rotate(${f*1.1})`}><ellipse rx="380" ry="135" fill="#b56b3e"/><ellipse rx="345" ry="108" fill="#2c1710"/><ellipse rx="310" ry="80" fill="#69402a"/>{Array.from({length:18},(_,i)=><Bean key={i} x={Math.cos(i*2.4)*250} y={Math.sin(i*2.4)*57} scale={.8} rotate={i*28+f*2}/>)}</g>
    <path d="M540 280V700" stroke="#e2a66e" strokeWidth="3" strokeDasharray="5 22" opacity=".5"/>
  </svg>
  <Arabic style={{position:"absolute",top:130,left:70,right:70,textAlign:"right"}}><div style={{fontSize:25,letterSpacing:3,color:"#d6a477"}}>مِداد  /  حبوب مختارة</div><div style={{fontSize:70,fontWeight:900,marginTop:20,lineHeight:1.25}}>الحكاية تبدأ<br/>من الحبة</div></Arabic>
  <Arabic style={{position:"absolute",bottom:140,left:80,right:80,textAlign:"center",fontSize:28,color:"#d8b18c"}}>تحميص حرفي • دفعات صغيرة</Arabic>
</AbsoluteFill>};

const Grinder:React.FC=()=>{const f=useCurrentFrame();const rotation=f*14;return <AbsoluteFill style={{background:"linear-gradient(145deg,#d9c5a6,#89705a 52%,#38251b)"}}>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
    <path d="M0 1440 Q540 1320 1080 1440V1920H0Z" fill="#37271d"/>
    <g transform="translate(540 750)"><path d="M-240 -420 Q0 -500 240 -420 L205 130 Q0 205 -205 130Z" fill="#b8b5a9" stroke="#413c35" strokeWidth="18"/><ellipse cy="-420" rx="240" ry="75" fill="#e1ded3" stroke="#514b42" strokeWidth="16"/><ellipse cy="-418" rx="185" ry="48" fill="#271811"/><g transform={`rotate(${rotation})`}><circle cy="-420" r="91" fill="#776d60" stroke="#d0c5b1" strokeWidth="9"/><circle cy="-420" r="61" fill="#33251c" stroke="#b6a58d" strokeWidth="8"/>{Array.from({length:12},(_,i)=><path key={i} d={`M${Math.cos(i*Math.PI/6)*63} ${-420+Math.sin(i*Math.PI/6)*63}L${Math.cos(i*Math.PI/6)*88} ${-420+Math.sin(i*Math.PI/6)*88}`} stroke="#e0c8a7" strokeWidth="9" strokeLinecap="round"/>)}<circle cy="-420" r="24" fill="#b77b4a"/><g>{Array.from({length:10},(_,i)=><Bean key={i} x={Math.cos(i*2*Math.PI/10)*125} y={Math.sin(i*2*Math.PI/10)*35-420} scale={.8} rotate={i*36+rotation}/>)}</g></g><path d="M-175 135H175L125 410H-125Z" fill="#33251d" stroke="#c5b9a5" strokeWidth="12"/><path d="M-100 190H100L72 365H-72Z" fill="#5c3825"/><g>{Array.from({length:22},(_,i)=><circle key={i} cx={-90+(i*41)%180} cy={200+(i*53+f*9)%155} r={3+i%4} fill="#d5a36c"/>)}</g></g>
    <path d="M540 1180V1340" stroke="#b87a4d" strokeWidth="12" strokeDasharray="8 16"/><path d="M380 1380 Q540 1320 700 1380L660 1510H420Z" fill="#b9a58c" stroke="#3c2b20" strokeWidth="14"/>{Array.from({length:32},(_,i)=><Bean key={i} x={420+(i*61)%240} y={1390+(i*37)%95} scale={.38} rotate={i*47}/>)}
  </svg>
  <Arabic style={{position:"absolute",top:150,left:65,right:65,textAlign:"left"}}><div style={{fontSize:25,color:"#f8e7d2"}}>01 / الطحن الطازج</div><div style={{fontSize:62,fontWeight:900,marginTop:18}}>نطحنها<br/>لحظة التحضير</div></Arabic>
  <div style={{position:"absolute",bottom:135,left:70,right:70,textAlign:"center",color:"#f5e6d4",fontSize:24}}>من حبوب كاملة إلى طحن متجانس</div>
</AbsoluteFill>};

const Brew:React.FC=()=>{const f=useCurrentFrame();const pour=interpolate(f,[0,18,88],[0,1,1],clamp);const steam=interpolate(f,[0,45],[0,1],clamp);return <AbsoluteFill style={{background:"linear-gradient(115deg,#111c1b,#39443a 55%,#17211d)"}}>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
    <path d="M0 1510H1080V1920H0Z" fill="#29251e"/><path d="M120 0H960L850 480H230Z" fill="#b9a17e" opacity=".13"/>
    <g transform="translate(550 500)"><path d="M-190 -120H190L150 330Q0 390 -150 330Z" fill="#d9d1c2" stroke="#8e887c" strokeWidth="16"/><ellipse cy="-120" rx="190" ry="50" fill="#eee5d6" stroke="#8e887c" strokeWidth="14"/><ellipse cy="-112" rx="148" ry="31" fill="#3c2114"/><path d="M-80 340L-65 560H65L80 340" fill="#d7ccbb" stroke="#8e887c" strokeWidth="13"/><path d="M-65 560H65" stroke="#a98b6a" strokeWidth="12"/></g>
    <g transform="translate(430 220)"><path d="M-110 -70Q-130 -180 0 -190Q130 -180 110 -70L95 80Q0 135 -95 80Z" fill="#b6b2a6" stroke="#504c45" strokeWidth="14"/><ellipse cy="-174" rx="62" ry="19" fill="#d9d5c9" stroke="#504c45" strokeWidth="10"/><path d="M-95 -70Q-205 -70 -200 55Q-185 160 -85 120" fill="none" stroke="#b6b2a6" strokeWidth="25"/><path d="M95 -95Q210 -120 200 5Q195 65 125 120" fill="none" stroke="#b6b2a6" strokeWidth="28" strokeLinecap="round"/><path d="M-28 102H28L20 145H-20Z" fill="#9e988b" stroke="#504c45" strokeWidth="8"/></g>
    <path d={`M550 355 Q${550+Math.sin(f/5)*8} 500 550 560 L550 900`} stroke="#c8dfd6" strokeWidth={20+pour*8} fill="none" strokeLinecap="round" opacity={pour}/>
    <path d="M550 355 Q540 510 550 560" stroke="#f7f1df" strokeWidth="6" fill="none" opacity={pour}/>
    <ellipse cx="550" cy="895" rx={140*pour} ry={22*pour} fill="#b77a48" opacity={pour}/>
    {Array.from({length:8},(_,i)=><path key={i} d={`M${420+i*36} 420 Q${380+i*42+Math.sin(f/8+i)*16} ${340-i%3*30} ${420+i*36} 260`} stroke="#f6f0e4" strokeWidth="11" fill="none" opacity={steam*(.72+(i%3)*.08)} strokeLinecap="round"/>)}
    <path d="M360 895 Q550 960 740 895" fill="none" stroke="#f0d3a2" strokeWidth="5" opacity=".4"/>
  </svg>
  <Arabic style={{position:"absolute",top:130,left:60,right:60,textAlign:"right"}}><div style={{fontSize:24,color:"#c9b99a"}}>02 / الاستخلاص</div><div style={{fontSize:65,fontWeight:900,marginTop:20}}>ماء ساخن…<br/>وقوام يتكوّن</div></Arabic>
  <Arabic style={{position:"absolute",bottom:130,left:70,right:70,textAlign:"center",fontSize:27,color:"#dfc6a5"}}>تدفق متصل • بخار يتصاعد • نكهة تُستخلص</Arabic>
</AbsoluteFill>};

const PourCup:React.FC=()=>{const f=useCurrentFrame();const level=interpolate(f,[0,82],[0,1],clamp);const streamX=540+Math.sin(f/10)*3;return <AbsoluteFill style={{background:"radial-gradient(ellipse at 66% 48%,#79543a,#26170f 62%,#100b08)"}}>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
    <path d="M0 1530 Q540 1470 1080 1530V1920H0Z" fill="#1a120e"/>
    <g transform="translate(570 1190)"><path d="M-220 -240H220L185 170Q0 260 -185 170Z" fill="#e9dfcc" stroke="#9f8d75" strokeWidth="18"/><ellipse cy="-240" rx="220" ry="58" fill="#f8efdf" stroke="#9f8d75" strokeWidth="14"/><path d="M220 -130Q410 -150 365 30Q340 150 190 100" fill="none" stroke="#e6dac7" strokeWidth="42"/><path d={`M-188 ${-240+level*280} Q0 ${-220+level*300} 188 ${-240+level*280} L170 160Q0 235 -170 160Z`} fill="#4a2517"/><ellipse cy={-240+level*280} rx="190" ry="43" fill="#b97843"/><ellipse cy={-245+level*280} rx="142" ry="26" fill="#d69b60" opacity=".9"/><path d="M-115 -245 Q0 -275 115 -245" stroke="#f3d5a0" strokeWidth="12" fill="none" opacity=".65"/></g>
    <g transform="translate(540 255)"><path d="M-125 -155 Q0 -210 125 -155 L95 10 Q0 55 -95 10Z" fill="#b8b3a5" stroke="#514b42" strokeWidth="13"/><path d="M105 -125 Q205 -150 180 -45 L95 -18" fill="none" stroke="#b8b3a5" strokeWidth="25" strokeLinecap="round"/><path d="M-55 -160 Q0 -205 55 -160" fill="none" stroke="#e7dfd0" strokeWidth="9"/><path d="M-32 35H32L24 78H-24Z" fill="#9e988b" stroke="#514b42" strokeWidth="8"/></g>\n    <path d={`M${streamX} 335 C${streamX-6} 510 ${streamX+7} 690 ${streamX} 950`} stroke="#b8733f" strokeWidth="24" fill="none" strokeLinecap="round"/><path d={`M${streamX-4} 300 C${streamX-10} 510 ${streamX+3} 690 ${streamX-4} 950`} stroke="#edc18a" strokeWidth="6" fill="none" opacity=".75"/>
    <g transform="translate(170 420) rotate(-18)"><rect x="-80" y="-170" width="160" height="340" rx="25" fill="#4a2a1d" stroke="#d5b48e" strokeWidth="7"/><rect x="-62" y="-130" width="124" height="260" rx="9" fill="#e7d8c0"/><text x="0" y="-35" textAnchor="middle" fontSize="31" fill="#44291c" fontWeight="bold">مِداد</text><text x="0" y="8" textAnchor="middle" fontSize="14" fill="#75513a">COFFEE</text><text x="0" y="45" textAnchor="middle" fontSize="13" fill="#75513a">FRESH ROAST</text></g>
  </svg>
  <Arabic style={{position:"absolute",top:125,left:70,right:70,textAlign:"right"}}><div style={{fontSize:24,color:"#d7b58d"}}>03 / لحظة الصب</div><div style={{fontSize:64,fontWeight:900,marginTop:18}}>من العبوة<br/>إلى فنجانك</div></Arabic>
  <Arabic style={{position:"absolute",bottom:145,left:80,right:80,textAlign:"center",fontSize:27,color:"#e6c8a4"}}>صبّة واحدة متصلة… حتى يمتلئ الفنجان</Arabic>
</AbsoluteFill>};

const Hero:React.FC=()=>{const f=useCurrentFrame();const rise=interpolate(f,[0,65],[120,0],clamp);const scale=interpolate(f,[0,90],[.92,1],clamp);return <AbsoluteFill style={{background:"linear-gradient(140deg,#101714,#354035 48%,#141b16)"}}>
  <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 48% 55%,#c18a4d33,transparent 52%)"}}/>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute"}}>
    <path d="M0 1510 Q540 1440 1080 1510V1920H0Z" fill="#28241d"/>
    <g transform={`translate(0 ${rise}) translate(540 900) scale(${scale}) translate(-540 -900)`}>
      <ellipse cx="540" cy="1390" rx="370" ry="54" fill="#080b08" opacity=".5"/>
      <path d="M365 570 Q540 510 715 570 L680 1320 Q540 1400 400 1320Z" fill="#d8c9ad" stroke="#9d8768" strokeWidth="18"/>
      <path d="M715 750 Q920 700 880 980 Q850 1140 690 1090" fill="none" stroke="#cbb99c" strokeWidth="54"/>
      <path d="M405 900H675L665 1180Q540 1240 415 1180Z" fill="#4a2719"/>
      <rect x="390" y="800" width="300" height="230" rx="12" fill="#eee2cc" stroke="#a98c6c" strokeWidth="8"/>
      <text x="540" y="900" textAnchor="middle" fontSize="76" fontWeight="bold" fill="#3b2418">مِداد</text>
      <path d="M430 935H650" stroke="#a66a43" strokeWidth="5"/>
      <text x="540" y="980" textAnchor="middle" fontSize="22" fill="#72523b">قهوة مختصة</text>
      <g transform="translate(820 800) rotate(12) scale(1.18)"><path d="M-88 -180L88 -180L80 142Q0 196 -80 142Z" fill="#40251a" stroke="#d6b48d" strokeWidth="7"/><path d="M-88 -180L-70 -198H70L88 -180" fill="#6b3b26" stroke="#d6b48d" strokeWidth="6"/><path d="M-78 -145H78M-77 -135H77" stroke="#d6b48d" strokeWidth="5"/><path d="M-76 -112L-65 128M76 -112L65 128" stroke="#9a6746" strokeWidth="5" opacity=".8"/><rect x="-68" y="-105" width="136" height="205" rx="4" fill="#e6d7bd" stroke="#b48b67" strokeWidth="4"/><text x="0" y="-28" textAnchor="middle" fontSize="42" fill="#40251a" fontWeight="bold">مِداد</text><path d="M-48 -8H48" stroke="#a66a43" strokeWidth="4"/><text x="0" y="25" textAnchor="middle" fontSize="15" fill="#76533b">WHOLE BEAN</text><text x="0" y="50" textAnchor="middle" fontSize="12" fill="#76533b">FRESH ROAST</text></g>
      <path d="M170 1350H910" stroke="#b17a4b" strokeWidth="4" opacity=".7"/>
    </g>
    {Array.from({length:5},(_,i)=><path key={i} d={`M${410+i*62} 460 Q${380+i*70+Math.sin(f/9+i)*18} 360 ${410+i*62} 270`} stroke="#f1dfc5" strokeWidth="5" fill="none" opacity=".32"/>)}
  </svg>
  <Arabic style={{position:"absolute",top:140,left:65,right:65,textAlign:"center"}}><div style={{fontSize:28,color:"#d7b58d",letterSpacing:2}}>مِداد • قهوة مختصة</div><div style={{fontSize:86,fontWeight:900,marginTop:28}}>اصنع لحظتك</div><div style={{fontSize:30,marginTop:18,color:"#e2c7a5"}}>من أول حبة… إلى آخر رشفة</div></Arabic>
  <Arabic style={{position:"absolute",bottom:130,left:70,right:70,textAlign:"center",fontSize:25,color:"#d5b48d"}}>ROASTED WITH CARE  /  BREWED FOR YOU</Arabic>
</AbsoluteFill>};

export const FictionalCoffeeVideo:React.FC=()=> <AbsoluteFill>
  <Sequence from={0} durationInFrames={75}><Beans/></Sequence>
  <Sequence from={75} durationInFrames={75}><Grinder/></Sequence>
  <Sequence from={150} durationInFrames={90}><Brew/></Sequence>
  <Sequence from={240} durationInFrames={105}><PourCup/></Sequence>
  <Sequence from={345} durationInFrames={105}><Hero/></Sequence>
</AbsoluteFill>;
