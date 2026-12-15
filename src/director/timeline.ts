import { ProjectSpec, SceneSpec, totalFrames } from "./schema";

export interface TimelineShot {
  id: string;
  index: number;
  from: number;
  durationInFrames: number;
  endExclusive: number;
  scene: SceneSpec;
}

/** Builds from the canonical half-open frame ranges validated in schema.ts. */
export function buildTimeline(project: ProjectSpec): TimelineShot[] {
  let cursor = 0;
  const shots = project.scenes.map((scene, index) => {
    const durationInFrames = scene.endFrame - scene.startFrame;
    if (scene.startFrame !== cursor || durationInFrames !== Math.round(scene.duration * project.fps)) {
      throw new Error(`Timeline frame conflict at ${scene.id}: expected start ${cursor} and duration ${Math.round(scene.duration * project.fps)}, received ${scene.startFrame}–${scene.endFrame}`);
    }
    const shot = { id: scene.id, index, from: scene.startFrame, durationInFrames, endExclusive: scene.endFrame, scene };
    cursor = scene.endFrame;
    return shot;
  });
  if (cursor !== totalFrames(project)) throw new Error("Timeline frame accounting mismatch");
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
