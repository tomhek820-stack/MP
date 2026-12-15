export type VisualIntent = "process" | "data-flow" | "comparison" | "metrics" | "device" | "story";
export type CameraLanguage = "macro" | "close" | "medium" | "wide" | "tracking" | "orbit";
export interface VisualTreatment { intent: VisualIntent; camera: CameraLanguage; composition: "center-stage" | "split" | "vertical-flow" | "chart-stage" | "hero-product" | "story-beats"; motion: "sequential-build" | "follow-path" | "reveal-contrast" | "grow-from-baseline" | "hero-drift" | "match-cut"; depth: "flat" | "layered" | "spatial"; recommendedVisuals: readonly string[]; }
const TREATMENTS: Record<VisualIntent, VisualTreatment> = {
 process:{intent:"process",camera:"tracking",composition:"vertical-flow",motion:"sequential-build",depth:"layered",recommendedVisuals:["numbered stages","directional connectors","active-stage lighting"]},
 "data-flow":{intent:"data-flow",camera:"macro",composition:"center-stage",motion:"follow-path",depth:"spatial",recommendedVisuals:["source and destination nodes","moving data packets","visible path state"]},
 comparison:{intent:"comparison",camera:"wide",composition:"split",motion:"reveal-contrast",depth:"layered",recommendedVisuals:["matched before/after scale","contrasting states","one comparison metric"]},
 metrics:{intent:"metrics",camera:"medium",composition:"chart-stage",motion:"grow-from-baseline",depth:"layered",recommendedVisuals:["baseline","animated values","clear units and labels"]},
 device:{intent:"device",camera:"orbit",composition:"hero-product",motion:"hero-drift",depth:"spatial",recommendedVisuals:["recognizable device silhouette","screen detail","motivated camera movement"]},
 story:{intent:"story",camera:"wide",composition:"story-beats",motion:"match-cut",depth:"spatial",recommendedVisuals:["establishing image","cause-and-effect action","visual continuity object"]}
};
export function getVisualTreatment(intent:VisualIntent):VisualTreatment{return TREATMENTS[intent];}
export function visualIntentFromKeywords(text:string):VisualIntent{
 const value=text.toLocaleLowerCase();
 if(/(مقارنة|قبل|بعد|vs|versus|compare|difference)/i.test(value))return "comparison";
 if(/(نسبة|إحصائ|إحصاء|رقم|زيادة|انخفاض|معدل|chart|metric|statistics|percent)/i.test(value))return "metrics";
 if(/(خطوة|مراحل|عملية|كيف يعمل|process|workflow|step)/i.test(value))return "process";
 if(/(شبكة|اتصال|حزمة بيانات|تدفق|مسار|server|network|data flow|packet)/i.test(value))return "data-flow";
 if(/(هاتف|جهاز|حاسوب|شاشة|معالج|device|phone|laptop|hardware)/i.test(value))return "device";
 return "story";
}
export function progressAtFrame(frame:number,durationInFrames:number,delay=0,span=24):number{
 if(![frame,durationInFrames,delay,span].every(Number.isFinite)||durationInFrames<1||span<1)return 0;
 return Math.max(0,Math.min(1,(frame-delay)/span));
}
export function quadraticPoint(t:number,start:[number,number],control:[number,number],end:[number,number]):[number,number]{
 const p=Math.max(0,Math.min(1,t)),q=1-p;
 return [q*q*start[0]+2*q*p*control[0]+p*p*end[0],q*q*start[1]+2*q*p*control[1]+p*p*end[1]];
}
export function normalizedBarHeight(value:number,max:number):number{
 if(!Number.isFinite(value)||!Number.isFinite(max)||max<=0)return 0;
 return Math.max(0,Math.min(1,value/max));
}
