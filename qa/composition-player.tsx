import React, {useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {Player, type PlayerRef} from "@remotion/player";
import {motionTiming} from "../src/three-ai-tools-motion-timing";
import luxuryProject from "../projects/luxury-gold/project.json";

declare global {
  interface Window {
    __MP_QA_READY?: boolean;
    __MP_QA_SEEK?: (frame:number)=>boolean;
    __MP_QA_CURRENT_FRAME?: number;
    __MP_QA_ERROR?: string;
  }
}

type Entry = {
  composition:string; width:number; height:number; fps:number; durationInFrames:number;
  load:()=>Promise<React.ComponentType<any>>; inputProps?:Record<string,unknown>;
};

const luxuryDuration=luxuryProject.scenes.reduce((frames,scene)=>frames+Math.round(scene.durationSeconds*luxuryProject.fps),0);
const registry:Record<string,Entry>={
  "ai-agent-workflow":{composition:"MPAIAgentWorkflow",width:1080,height:1920,fps:30,durationInFrames:900,load:async()=>(await import("../src/AgentWorkflowVideo")).AgentWorkflowVideo},
  "battery-charge":{composition:"MPBatteryCharge",width:1080,height:1920,fps:30,durationInFrames:900,load:async()=>(await import("../src/BatteryChargeVideo")).BatteryChargeVideo},
  "blue-sky":{composition:"MPBlueSky",width:1080,height:1920,fps:30,durationInFrames:450,load:async()=>(await import("../src/BlueSkyVideo")).BlueSkyVideo},
  "fictional-coffee":{composition:"MPFictionalCoffee",width:1080,height:1920,fps:30,durationInFrames:450,load:async()=>(await import("../src/FictionalCoffeeVideo")).FictionalCoffeeVideo},
  "gps-location":{composition:"MPGPSLocation",width:1080,height:1920,fps:30,durationInFrames:900,load:async()=>(await import("../src/GPSLocationExplainer")).GPSLocationExplainer},
  "kit-proof":{composition:"MPCloudSync",width:1080,height:1920,fps:30,durationInFrames:450,load:async()=>(await import("../src/CloudSyncVideo")).CloudSyncVideo},
  "luxury-gold":{composition:"MPLuxuryAd",width:luxuryProject.width,height:luxuryProject.height,fps:luxuryProject.fps,durationInFrames:luxuryDuration,load:async()=>(await import("../src/Video")).LuxuryGoldVideo},
  "motion-showcase":{composition:"MPMotionAll60",width:1920,height:1080,fps:30,durationInFrames:3600,load:async()=>(await import("../src/MotionShowcase")).MotionShowcase},
  "nfc-payment":{composition:"MPNFCPayment",width:1080,height:1920,fps:30,durationInFrames:1200,load:async()=>(await import("../src/NfcPaymentVideo")).NfcPaymentVideo},
  "noise-cancel":{composition:"MPNoiseCancel",width:1080,height:1920,fps:30,durationInFrames:1200,load:async()=>(await import("../src/NoiseCancelVideo")).NoiseCancelVideo},
  "phone-inside":{composition:"MPTouchScreen",width:1080,height:1920,fps:30,durationInFrames:900,load:async()=>(await import("../src/TouchScreenVideo")).TouchScreenVideo},
  "three-ai-tools":{composition:"MPThreeAITools",width:1080,height:1920,fps:motionTiming.fps,durationInFrames:motionTiming.totalFrames,load:async()=>(await import("../src/AIToolsShowcase")).AIToolsShowcase,inputProps:{timing:motionTiming}}
};

const selected=new URLSearchParams(window.location.search).get("video")||"";
const entry=registry[selected];
const mount=document.getElementById("root");
if(!mount) throw new Error("Missing #root mount element");

const App:React.FC=()=>{
  const ref=useRef<PlayerRef>(null);
  const [Component,setComponent]=useState<React.ComponentType<any>|null>(null);
  useEffect(()=>{
    if(!entry){window.__MP_QA_ERROR="Unknown selected video: "+selected;return;}
    entry.load().then(component=>setComponent(()=>component)).catch(error=>{window.__MP_QA_ERROR=String(error);});
  },[]);
  useEffect(()=>{
    const player=ref.current;
    if(!Component||!player)return;
    const onSeeked=(event:any)=>{window.__MP_QA_CURRENT_FRAME=event.detail.frame;};
    const onError=(event:any)=>{window.__MP_QA_ERROR=String(event.detail.error);};
    player.addEventListener("seeked",onSeeked);
    player.addEventListener("error",onError);
    window.__MP_QA_CURRENT_FRAME=player.getCurrentFrame();
    window.__MP_QA_SEEK=(frame:number)=>{
      if(frame<0||frame>=entry.durationInFrames)return false;
      player.seekTo(frame);return true;
    };
    window.__MP_QA_READY=true;
    return ()=>{
      player.removeEventListener("seeked",onSeeked);
      player.removeEventListener("error",onError);
      window.__MP_QA_READY=false;
    };
  },[Component]);
  if(!entry)return <div data-qa-error="unknown-video">Unknown selected video: {selected}</div>;
  if(!Component)return <div data-qa-loading="true">Loading selected Composition</div>;
  return <div data-qa-player-root style={{width:entry.width>entry.height?1200:540,height:entry.width>entry.height?675:960,position:"relative",overflow:"hidden"}}>
    <Player ref={ref} component={Component} compositionWidth={entry.width} compositionHeight={entry.height}
      durationInFrames={entry.durationInFrames} fps={entry.fps} inputProps={entry.inputProps||{}}
      controls={false} autoPlay={false} loop={false} initialFrame={0} acknowledgeRemotionLicense={true} style={{width:"100%",height:"100%"}}/>
  </div>;
};

createRoot(mount).render(<App/>);
