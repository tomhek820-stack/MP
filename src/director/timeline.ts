import {ProjectSpec, SceneSpec, totalFrames} from "./schema";
export interface TimelineShot { id:string; index:number; from:number; durationInFrames:number; endExclusive:number; scene:SceneSpec }
export function buildTimeline(project:ProjectSpec): TimelineShot[] {
  let cursor=0;
  const shots=project.scenes.map((scene,index)=>{
    const durationInFrames=Math.round(scene.durationSeconds*project.fps);
    const shot={id:scene.id,index,from:cursor,durationInFrames,endExclusive:cursor+durationInFrames,scene};
    cursor+=durationInFrames;
    return shot;
  });
  if(cursor!==totalFrames(project)) throw new Error("Timeline frame accounting mismatch");
  for(let i=0;i<shots.length;i++){
    if(shots[i].durationInFrames<1) throw new Error(`Scene ${shots[i].id} has no frames`);
    if(shots[i].endExclusive!==shots[i].from+shots[i].durationInFrames) throw new Error("Invalid frame range");
  }
  return shots;
}
export function formatTime(frame:number,fps:number):string{return (frame/fps).toFixed(3)+"s";}
