import {access,stat} from "node:fs/promises";
import {spawnSync} from "node:child_process";
const file=process.argv[2]??"out/luxury-gold.mp4";
const expectedDuration=Number(process.argv[3]??45);
async function main(){
 await access(file); const info=await stat(file);
 if(info.size<50_000) throw new Error(`MP4 is suspiciously small: ${info.size} bytes`);
 const probe=spawnSync("ffprobe",["-v","error","-show_entries","format=duration:stream=codec_name,width,height,r_frame_rate,pix_fmt","-of","json",file],{encoding:"utf8"});
 if(probe.status!==0) throw new Error(`ffprobe failed: ${probe.stderr}`);
 const data=JSON.parse(probe.stdout) as {format?:{duration?:string};streams?:Array<{codec_name?:string;width?:number;height?:number;r_frame_rate?:string;pix_fmt?:string}>};
 const video=data.streams?.find(s=>s.codec_name==="h264");
 if(!video) throw new Error("No H.264 video stream found");
 if(video.width!==1920||video.height!==1080) throw new Error(`Unexpected dimensions: ${video.width}x${video.height}`);
 if(video.r_frame_rate!=="30/1") throw new Error(`Unexpected frame rate: ${video.r_frame_rate}`);
 if(video.pix_fmt!=="yuv420p") throw new Error(`Unexpected pixel format: ${video.pix_fmt}`);
 const duration=Number(data.format?.duration??0);
 if(!Number.isFinite(duration)||Math.abs(duration-expectedDuration)>0.25) throw new Error(`Duration ${duration}s differs from expected ${expectedDuration}s`);
 process.stdout.write(`MP_QC_PASS file=${file} bytes=${info.size} duration=${duration.toFixed(3)}s 1920x1080 30fps H.264 yuv420p\\n`);
}
main().catch(e=>{process.stderr.write(`MP_QC_FAIL ${e instanceof Error?e.message:String(e)}\\n`);process.exit(1);});
