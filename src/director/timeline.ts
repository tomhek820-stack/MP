import { ProjectSpec, SceneSpec, totalFrames } from "./schema";

export interface TimelineShot {
  id: string;
  index: number;
  from: number;
  durationInFrames: number;
  endExclusive: number;
  scene: SceneSpec;
}

/** Builds an ordered timeline; intentional overlaps are preserved for transition staging. */
export function buildTimeline(project: ProjectSpec): TimelineShot[] {
  let coveredUntil = 0;
  let previousStart = -1;
  const shots = project.scenes.map((scene, index) => {
    const durationInFrames = scene.endFrame - scene.startFrame;
    const expectedFrames = Math.round(scene.duration * project.fps);
    if (scene.startFrame < previousStart || scene.startFrame > coveredUntil || durationInFrames !== expectedFrames) {
      throw new Error(`Timeline frame conflict at ${scene.id}: expected ordered, gap-free ${expectedFrames}-frame range within covered frames 0–${coveredUntil}, received ${scene.startFrame}–${scene.endFrame}`);
    }
    previousStart = scene.startFrame;
    coveredUntil = Math.max(coveredUntil, scene.endFrame);
    return { id: scene.id, index, from: scene.startFrame, durationInFrames, endExclusive: scene.endFrame, scene };
  });
  if (coveredUntil !== totalFrames(project)) throw new Error("Timeline frame accounting mismatch");
  for (const shot of shots) {
    if (shot.durationInFrames < 1 || shot.endExclusive !== shot.from + shot.durationInFrames) {
      throw new Error(`Invalid frame range for scene ${shot.id}`);
    }
  }
  return shots;
}

export function formatTime(frame: number, fps: number): string {
  return (frame / fps).toFixed(3) + "s";
}
