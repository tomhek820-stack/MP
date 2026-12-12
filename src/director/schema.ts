export type ScenePreset = "title" | "reveal" | "statement";

export interface SceneSpec {
  id: string;
  durationSeconds: number;
  title: string;
  subtitle?: string;
  preset: ScenePreset;
  accent?: string;
}

export interface ProjectSpec {
  title: string;
  width: number;
  height: number;
  fps: number;
  voiceover?: string;
  soundtrack?: string;
  scenes: SceneSpec[];
}

export function validateProject(input: unknown): ProjectSpec {
  if (!input || typeof input !== "object") throw new Error("Project must be a JSON object");
  const p = input as Partial<ProjectSpec>;
  if (!p.title || typeof p.title !== "string") throw new Error("title is required");
  if (p.width !== 1920 || p.height !== 1080) throw new Error("Current render profile must be 1920x1080");
  if (p.fps !== 30) throw new Error("Current render profile must be 30 FPS");
  if (!Array.isArray(p.scenes) || p.scenes.length === 0) throw new Error("At least one scene is required");
  for (const field of ["voiceover", "soundtrack"] as const) {
    const value = p[field];
    if (value !== undefined && (typeof value !== "string" || value.startsWith("/") || value.includes(".."))) {
      throw new Error(`Invalid relative public asset path: ${field}`);
    }
  }
  const ids = new Set<string>();
  for (const [i, scene] of p.scenes.entries()) {
    if (!scene || typeof scene !== "object") throw new Error(`scenes[${i}] must be an object`);
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(scene.id)) throw new Error(`Invalid scene id at index ${i}`);
    if (ids.has(scene.id)) throw new Error(`Duplicate scene id: ${scene.id}`);
    ids.add(scene.id);
    if (!Number.isFinite(scene.durationSeconds) || scene.durationSeconds <= 0 || scene.durationSeconds > 120) throw new Error(`Invalid duration for scene ${scene.id}`);
    if (!scene.title || typeof scene.title !== "string") throw new Error(`Missing title for scene ${scene.id}`);
    if (!["title", "reveal", "statement"].includes(scene.preset)) throw new Error(`Unsupported preset for scene ${scene.id}`);
  }
  return p as ProjectSpec;
}

export const totalFrames = (project: ProjectSpec): number =>
  project.scenes.reduce((sum, scene) => sum + Math.round(scene.durationSeconds * project.fps), 0);
