import React, {useEffect, useRef} from "react";
import {createRoot} from "react-dom/client";
import {Player, type PlayerRef} from "@remotion/player";
import {withCairoFont} from "../src/kit/fonts";
import {BatteryChargeVideo} from "../src/BatteryChargeVideo";
import {BlueSkyVideo} from "../src/BlueSkyVideo";
import {FictionalCoffeeVideo} from "../src/FictionalCoffeeVideo";
import {GPSLocationExplainer} from "../src/GPSLocationExplainer";
import {CloudSyncVideo} from "../src/CloudSyncVideo";
import {LuxuryGoldVideo} from "../src/Video";
import {MotionShowcase} from "../src/MotionShowcase";
import {NfcPaymentVideo} from "../src/NfcPaymentVideo";
import {NoiseCancelVideo} from "../src/NoiseCancelVideo";
import {TouchScreenVideo} from "../src/TouchScreenVideo";
import {AIToolsShowcase} from "../src/AIToolsShowcase";
import {motionTiming} from "../src/three-ai-tools-motion-timing";
import luxuryProject from "../projects/luxury-gold/project.json";

declare global {
  interface Window {
    __MP_QA_READY?: boolean;
    __MP_QA_SEEK?: (frame: number) => boolean;
    __MP_QA_CURRENT_FRAME?: number;
    __MP_QA_ERROR?: string;
  }
}

type Entry = {
  composition: string;
  component: React.ComponentType<any>;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  inputProps?: Record<string, unknown>;
};

const luxuryDuration = luxuryProject.scenes.reduce(
  (frames, scene) => frames + Math.round(scene.durationSeconds * luxuryProject.fps), 0
);

const registry: Record<string, Entry> = {
  "battery-charge": {composition:"MPBatteryCharge",component:withCairoFont(BatteryChargeVideo),width:1080,height:1920,fps:30,durationInFrames:900},
  "blue-sky": {composition:"MPBlueSky",component:withCairoFont(BlueSkyVideo),width:1080,height:1920,fps:30,durationInFrames:450},
  "fictional-coffee": {composition:"MPFictionalCoffee",component:withCairoFont(FictionalCoffeeVideo),width:1080,height:1920,fps:30,durationInFrames:450},
  "gps-location": {composition:"MPGPSLocation",component:withCairoFont(GPSLocationExplainer),width:1080,height:1920,fps:30,durationInFrames:900},
  "kit-proof": {composition:"MPCloudSync",component:withCairoFont(CloudSyncVideo),width:1080,height:1920,fps:30,durationInFrames:450},
  "luxury-gold": {composition:"MPLuxuryAd",component:withCairoFont(LuxuryGoldVideo),width:luxuryProject.width,height:luxuryProject.height,fps:luxuryProject.fps,durationInFrames:luxuryDuration},
  "motion-showcase": {composition:"MPMotionAll60",component:withCairoFont(MotionShowcase),width:1920,height:1080,fps:30,durationInFrames:3600},
  "nfc-payment": {composition:"MPNFCPayment",component:withCairoFont(NfcPaymentVideo),width:1080,height:1920,fps:30,durationInFrames:1200},
  "noise-cancel": {composition:"MPNoiseCancel",component:withCairoFont(NoiseCancelVideo),width:1080,height:1920,fps:30,durationInFrames:1200},
  "phone-inside": {composition:"MPTouchScreen",component:withCairoFont(TouchScreenVideo),width:1080,height:1920,fps:30,durationInFrames:900},
  "three-ai-tools": {composition:"MPThreeAITools",component:withCairoFont(AIToolsShowcase),width:1080,height:1920,fps:motionTiming.fps,durationInFrames:motionTiming.totalFrames,inputProps:{timing:motionTiming}}
};

const selected = new URLSearchParams(window.location.search).get("video") || "";
const entry = registry[selected];
const mount = document.getElementById("root");
if (!mount) throw new Error("Missing #root mount element");

const App: React.FC = () => {
  const ref = useRef<PlayerRef>(null);
  useEffect(() => {
    window.__MP_QA_SEEK = (frame: number) => {
      if (!ref.current || frame < 0 || frame >= (entry?.durationInFrames || 0)) return false;
      ref.current.seekTo(frame);
      return true;
    };
    const player = ref.current;
    if (!player) return;
    const onFrameUpdate = (event: any) => { window.__MP_QA_CURRENT_FRAME = event.detail.frame; };
    const onPlayerError = (event: any) => { window.__MP_QA_ERROR = String(event.detail.error); };
    player.addEventListener("frameupdate", onFrameUpdate);
    player.addEventListener("error", onPlayerError);
    window.__MP_QA_CURRENT_FRAME = player.getCurrentFrame();
    window.__MP_QA_READY = true;
    return () => {
      player.removeEventListener("frameupdate", onFrameUpdate);
      player.removeEventListener("error", onPlayerError);
      window.__MP_QA_READY = false;
    };
  }, []);
  if (!entry) return <div data-qa-error="unknown-video">Unknown selected video: {selected}</div>;
  return <div data-qa-player-root style={{width:entry.width>entry.height?1200:540,height:entry.width>entry.height?675:960,position:"relative",overflow:"hidden"}}>
    <Player
      ref={ref}
      component={entry.component}
      compositionWidth={entry.width}
      compositionHeight={entry.height}
      durationInFrames={entry.durationInFrames}
      fps={entry.fps}
      inputProps={entry.inputProps || {}}
      controls={false}
      autoPlay={false}
      loop={false}
      initialFrame={0}
       style={{width:"100%",height:"100%"}}
    />
  </div>;
};

createRoot(mount).render(<App />);
